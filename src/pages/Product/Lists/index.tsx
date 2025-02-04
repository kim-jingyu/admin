import { adminClient } from "apis/admin";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import GeneralTaskList, { RangePickerOption } from "containers/Task/GeneralTaskList";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./config";

const RANGE_PICKER_OPTIONS: RangePickerOption[] = [
	{
		label: "모든 날짜",
		field: null,
	},
	{
		label: "베송시작일",
		field: "deliver_at",
	},
];

const ProductLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const fetchData = async () => {
		try {
			const ret = await adminClient.get(`/products`);
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onCreate = async (data) => {
		console.log("[onCreate] callback", data);
		try {
			const ret = await adminClient.post(`/products`, data);
			console.log("[onCreate] ret", ret);
			toast.success("product saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save product");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.productId)) {
				throw new Error("productId is required");
			}
			if (_.isNil(data.price)) {
				throw new Error("price is required");
			}
			// stockQuantity
			if (_.isNil(data.stockQuantity)) {
				throw new Error("stockQuantity is required");
			}
			// price to number
			data.price = Number(data.price);
			// stockQuantity to number
			data.stockQuantity = Number(data.stockQuantity);
			const ret = await adminClient.put(`/products/${data.productId}`, _.omit(data, ["productId"]));
			console.log("[onEdit] ret", ret);
			toast.success("product updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update product");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this product?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`/products/${data.productId}`);
			console.log("[onDelete] ret", ret);
			toast.success("product deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete product");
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
						navigate(`${URI.PRODUCT_TRANSLATION_EDITOR}/${row.productId}`);
					}}>
					<div className="text-xs">상품번역</div>
				</IconButton>
			),
			align: "center",
		},
		...columns?.map((info) => {
			// if (info.field === "purchase_detail") {
			//     return {
			//         ...info,
			//         render: (value, field, row) => <CalculatorIcon className="size-4 cursor-pointer" onClick={() => { openPurchaseViewerModal(row) }}></CalculatorIcon>,
			//         visible: true,
			//         align: "center"
			//     }
			// }
			return info;
		}),
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품목록</PageTitle>
				<GeneralTaskList columnInfos={columnInfosWithTask} rangePickerOptions={RANGE_PICKER_OPTIONS} fetchDataUrl={"/products"}></GeneralTaskList>
				{/* <PagingTable
                    refreshKey={refreshKey}
                    fetchData={fetchData}
                    columns={columns}
                    isCrudable={true}
                    onCreate={onCreate}
                    onEdit={onEdit}
                    onDelete={onDelete}
                    isCreatable={false}
                /> */}
			</div>
		</Card>
	);
};

export default ProductLists;
