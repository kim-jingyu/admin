import authClient from "apis/auth";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { columns } from "./config";
import Modal from "components/Modal";

interface FilterParams {
	page: number;
	limit: number;
}

const UserLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [deleteUserPrompt, setDeleteUserPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);

	const fetchData = async (page: number, limit: number) => {
		try {
			const params: FilterParams = {
				page,
				limit,
			};

			const ret = await authClient.get(`/users`, { params });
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
		setDeleteUserPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteUser = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			const ret = await authClient.delete(`/users/${deleteTarget.userId}`);
			console.log("[onDelete] ret", ret);
			toast.success("회원이 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("회원 삭제에 실패했습니다");
		} finally {
			setDeleteUserPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const handleCancel = () => {
		setDeleteUserPrompt(false);
		setInputValue('');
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
					windowSize={50}
				/>
			</div>

			{deleteUserPrompt && (
				<Modal title="삭제 확인" onClose={() => setDeleteUserPrompt(false)}>
					<div className="p-4 space-y-4">
						<p className="mb-4">
							삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.
						</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
						<button onClick={handleCancel} className="px-4 py-2 border rounded">
							취소
						</button>
						<button
							onClick={deleteUser}
							className="px-4 py-2 bg-red-500 text-white rounded"
						>
							삭제
						</button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default UserLists;
