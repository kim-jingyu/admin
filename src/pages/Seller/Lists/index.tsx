import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sellerListColumns } from "./config";

const SellerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const [status, setStatus] = useState("");

	const statusOptions = [
		{ name: "모두", value: "" },
		{ name: "승인대기", value: "PENDING" },
		{ name: "승인거절", value: "REJECTED" },
		{ name: "활성화된 스토어", value: "ACTIVE" },
		{ name: "숨김 스토어", value: "BLIND" },
	];

	const fetchData = async () => {
		try {
			const params: Record<string, any> = {};
			if (status) params.status = status;
			const ret = await authClient.get(`/sellers`, { params });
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

	const onDelete = async (data) => {
		const ok = window.confirm("Are you sure to delete this seller?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/sellers/${data.sellerId}`);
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
						navigate(`/seller/${row.sellerId}/profile/editor`);
					}}
				>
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
					}}
				>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		{
			field: "select",
			label: "상세",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`/seller/${row.sellerId}/profile`);
					}}
				>
					<div className="text-xs">상세보기</div>
				</IconButton>
			),
		},
		...sellerListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>판매자목록</PageTitle>
				<select
					className="border border-gray-300 rounded px-3 py-2 pr-8 text-sm focus:ring-rose-500 focus:border-rose-500 w-auto"
					value={status}
					onChange={(e) => {
						setStatus(e.target.value);
						setRefreshKey(_.uniqueId());
					}}
				>
					{statusOptions.map((opt) => (
						<option key={opt.value ?? "all"} value={opt.value}>
							{opt.name}
						</option>
					))}
				</select>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					createUrl={URI.SELLER_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default SellerList;
