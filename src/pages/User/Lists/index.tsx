import authClient from "apis/auth";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { columns } from "./config";

interface FilterParams {
	page: number;
	limit: number;
}

const UserLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const fetchData = async (page: number, limit: number) => {
		try {
			const params: FilterParams = {
				page,
				limit,
			};

			const ret = await authClient.get(`/users`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page,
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
			const ret = await authClient.post(`/users`, data);
			console.log("[onCreate] ret", ret);
			toast.success("회원이 성공적으로 저장되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("회원 저장에 실패했습니다");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			const ret = await authClient.put(`/users/${data.userId}`, _.omit(data, ["userId"]));
			console.log("[onEdit] ret", ret);
			toast.success("회원이 성공적으로 수정되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("회원 수정에 실패했습니다");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("정말로 이 회원을 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/users/${data.userId}`);
			console.log("[onDelete] ret", ret);
			toast.success("회원이 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("회원 삭제에 실패했습니다");
		}
		return true;
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>회원목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columns}
					isCrudable={true}
					isCreatable={false}
					// onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default UserLists;
