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
import { sellerListColumns } from "./config";

const SellerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const fetchData = async () => {
		try {
			const ret = await authClient.get(`/sellers`);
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
			const ret = await authClient.post(`/sellers`, data);
			console.log("[onCreate] ret", ret);
			toast.success("seller saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save seller");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.sellerId)) {
				throw new Error("sellerId is required");
			}
			const ret = await authClient.put(`/sellers/${data.sellerId}`, _.omit(data, ["sellerId"]));
			console.log("[onEdit] ret", ret);
			toast.success("seller updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update seller");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this seller?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/sellers/${data.sellerId}`);
			console.log("[onDelete] ret", ret);
			toast.success("seller deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete seller");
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
						navigate(`${URI.SELLER_EDITOR}/${row.sellerId}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: "translationTask",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.SELLER_TRANSLATION_EDITOR}/${row.sellerId}`);
					}}>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		...sellerListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>판매자목록</PageTitle>

				{/* <GeneralTaskList columnInfos={columnInfosWithTask} randomKeyExternal={refreshKey}></GeneralTaskList> */}
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default SellerList;
