import { AdminClient } from "apis/admin";
import authClient from "apis/auth";
import Card from "components/Card";
import Select from "components/Form/Select";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useEffect, useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { applySellerSelectable } from "utils/helper";
import { managerListColumns } from "./config";
import { SellerSearchSelect } from "pages/Product/Lists/seller-search";
import { useProductParams } from "contexts/ProductParamContext";

interface FilterParams {
	searchText?: string;
	sellerId?: number;
	page: number;
	limit: number;
}

const ManagerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [sellerInfos, setSellerInfos] = useState([]);
	const [searchText, setSearchText] = useState(null);
	const [selectedSeller, setSelectedSeller] = useState(null);
	const navigate = useNavigate();

	useEffect(() => {
		AdminClient.getSellerInfos().then((infos) => {
			setSellerInfos(infos);
		});
	}, []);

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};

				if (searchText) {
					params.searchText = searchText;
				}

				if (selectedSeller && selectedSeller.value !== "") {
					params.sellerId = selectedSeller.value;
				}

				const ret = await authClient.get(`/managers`, { params });
				return {
					items: ret.data.data.items,
					page: ret.data.data.page,
					total: ret.data.data.total,
				};
			} catch (e) {
				console.error("[fetchData] error", e);
				return voidPagingTableData;
			}
		},
		[searchText, selectedSeller],
	);

	const onCreate = useCallback(async (data) => {
		try {
			const ret = await authClient.post(`/managers`, { ...data, sellerId: data.seller });
			toast.success("매니저 등록에 성공하였습니다.");
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("매니저 등록에 실패하였습니다. " + e.response?.data?.message);
		}
		return true;
	}, []);

	const onEdit = useCallback(async (data) => {
		try {
			if (_.isNil(data.managerId)) {
				throw new Error("managerId is required");
			}
			const ret = await authClient.put(`/managers/${data.managerId}`, {
				..._.omit(data, ["managerId"]),
				sellerId: data.seller,
			});
			if (ret.data?.data?.password) {
				toast.success(`매니저 정보가 수정되었습니다. 새로운 임시 비밀번호는 ${ret.data?.data?.password} 입니다.`);
			} else {
				toast.success("매니저 정보가 수정되었습니다.");
			}
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("매니저 정보 수정에 실패하였습니다. " + e.response?.data?.message);
		}
		return true;
	}, []);

	const onDelete = useCallback(async (data) => {
		const ok = window.confirm("정말로 이 매니저를 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/managers/${data.managerId}`);
			toast.success("매니저가 삭제되었습니다.");
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("매니저 삭제에 실패하였습니다. " + e.response?.data?.message);
		}
		return true;
	}, []);

	const columnInfoWithSelectable = applySellerSelectable(managerListColumns, sellerInfos);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>매니저목록</PageTitle>
				<SellerSearchSelect
					selectedSeller={selectedSeller}
					onSellerChange={(seller) => {
						if (seller) {
							const mapped = {
								name: seller.name,
								value: seller.sellerId,
								email: seller.email,
								...seller,
							};
							setSelectedSeller(mapped);
						} else {
							setSelectedSeller(null);
						}
						setRefreshKey(_.uniqueId());
					}}
				/>
				<PagingTable
					refreshKey={refreshKey}
					// refreshKey={selectedSeller?.value?.toString() ?? ""}
					fetchData={fetchData}
					columns={columnInfoWithSelectable}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
					windowSize={20}
				/>
			</div>
		</Card>
	);
};

export default ManagerList;
