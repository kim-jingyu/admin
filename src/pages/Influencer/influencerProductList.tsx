import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { influencerProductListColumns } from "./productConfig";
import { STORE_DOMAIN } from "common/config";

const InfluencerProductList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/influencer-products`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			toast.error("인플루언서 상품 목록을 불러오는데 실패했습니다.");
			return voidPagingTableData;
		}
	};

	const onDelete = async (data) => {
		const ok = window.confirm("이 인플루언서 상품을 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			await authClient.delete(`/influencer-products/${data.influencerProductId}`);
			toast.success("인플루언서 상품이 삭제되었습니다.");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("인플루언서 상품 삭제에 실패했습니다.");
		}
		return true;
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.INFLUENCER_PRODUCT_EDITOR}/${row.influencerProductId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: "link",
			label: "이동",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						window.open(
							// process.env.REACT_APP_STORE_DOMAIN} STORE_DOMAIN
							`${STORE_DOMAIN}/product/${row.product.productId}/influencer/${row.influencerProductId}`,
							"_black",
						);
					}}
				>
					<div className="text-xs">이동</div>
				</IconButton>
			),
		},

		...influencerProductListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 상품 목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_PRODUCT_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={100}
				/>
			</div>
		</Card>
	);
};

export default InfluencerProductList;
