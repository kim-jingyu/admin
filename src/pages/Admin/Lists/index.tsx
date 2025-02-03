import { adminClient } from "apis/admin";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { columns } from "./config";

const AdminLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const fetchData = async () => {
		try {
			const ret = await adminClient.get(`/admins`);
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
			const ret = await adminClient.post(`/admins`, data);
			console.log("[onCreate] ret", ret);
			toast.success("admin saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save admin");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.adminId)) {
				throw new Error("adminId is required");
			}
			const ret = await adminClient.put(`/admins/${data.adminId}`, _.omit(data, ["adminId"]));
			console.log("[onEdit] ret", ret);
			toast.success(`admin updated successfully\npassword:${ret.data.data.password}`);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update admin");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this admin?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`/admins/${data.adminId}`);
			console.log("[onDelete] ret", ret);
			toast.success("admin deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete admin");
		}
		return true;
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>직원목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columns}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default AdminLists;
