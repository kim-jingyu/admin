import authClient from "apis/auth";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _, {isEmpty, isNil} from "lodash";
import React, { useCallback, useMemo, useState } from "react";
import { columns } from "./config";
import IconButton from "../../../components/Form/Button/Icon";
import excelIcon from "../../../assets/logo/excel.png";
import {PencilSquareIcon} from "@heroicons/react/24/outline";
import {Column} from "../../../components/Table/Simple";
import {useNavigate} from "react-router-dom";
import {useProductParams} from "../../../contexts/ProductParamContext";
import {AxiosResponse} from "axios";
import Modal from "../../../components/Modal";
import Button from "../../../components/Form/Button";
import SpinnerMedium from "../../../components/Spinner/Medium";
import {toast} from "react-toastify";

interface FilterParams {
	page: number;
	limit: number;
	statusList: string;
}

const ProductQuantityManagementListPage = () => {
	const additionalParams = useProductParams();
	const navigate = useNavigate();
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const columnsWithCheckbox = useMemo(
		() => [
			{
				field: "enrollQuantity",
				label: "재고수정",
				visible: true,
				align: "center" as string,
				render: (value, field, row) => (
					<PencilSquareIcon className="size-4 cursor-pointer" onClick={() => navigate(`/product/quantity/editor/${row.productId}`)} />
				),
			},
			...columns.filter((col) => col.field !== 'isDisplayed'),
		] as Column[],
		[navigate],
	);

	const fetchData = useCallback(async (page: number, limit: number) => {
		try {
			const params: FilterParams = {
				page,
				limit,
				statusList: additionalParams.productParams.status,
			};
			const ret = await authClient.get(`/products`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page,
				total: ret.data.data.total,
			};
		} catch (e) {
			return voidPagingTableData;
		}
	}, []);

	const sentence = `• 재고없는 상품 다운로드 : 재고 없는 상품의 옵션별 재고 현황 엑셀 파일을 다운로드할 수 있습니다. • 선택한 상품 다운로드 : 선택한 상품의 옵션별 재고 현황 엑셀 파일을 다운로드할 수 있습니다.. • 재고 일괄 등록 : 재고 없는 상품 또는 선택한 상품의 옵션별 재고 현황 액셀 파일을 수정하신 후, 업로드하여 재고를 일괄 등록할 수 있습니다.`;

	const formatted = sentence
		.split(".")
		.filter((s) => s.trim() !== "")
		.map((s, i) => <React.Fragment key={i}>{s.trim()}.<br /></React.Fragment>);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>재고관리</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{formatted}</p>
				
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnsWithCheckbox}
					isCrudable={false}
					isEditable={false}
					windowSize={20}
				/>
			</div>
		</Card>
	);
};

export default ProductQuantityManagementListPage;
