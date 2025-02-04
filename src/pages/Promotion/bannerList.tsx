import { adminClient } from "apis/admin";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./bannerConfig";

const BannerListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page, limit) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await adminClient.get(`/banners`, { params });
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
			const ret = await adminClient.post(`/banners`, data);
			console.log("[onCreate] ret", ret);
			toast.success("banner saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save banner");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.bannerId)) {
				throw new Error("bannerId is required");
			}
			const ret = await adminClient.put(`/banners/${data.bannerId}`, _.omit(data, ["bannerId"]));
			console.log("[onEdit] ret", ret);
			toast.success("banner updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update banner");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this banner?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`/banners/${data.bannerId}`);
			console.log("[onDelete] ret", ret);
			toast.success("banner deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete banner");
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
						navigate(`${URI.BANNER_EDITOR}/${row.bannerId}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...columns?.map((info) => {
			return info;
		}),
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>배너목록</PageTitle>
				{/* <GeneralTaskList columnInfos={columnInfosWithTask} rangePickerOptions={RANGE_PICKER_OPTIONS} fetchDataUrl={"/banners"}></GeneralTaskList> */}
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					isEditable={false}
					onCreate={onCreate}
					// onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default BannerListPage;
