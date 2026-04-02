import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useState } from 'react';
import { toast } from 'react-toastify';
import { columns } from './config';
import Modal from 'components/Modal';

const AdminLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [deleteMemberPrompt, setDeleteMemberPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/admins`, { params });
			console.log('[fetchData] ret', ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error('[fetchData] error', e);
			return voidPagingTableData;
		}
	};

	const onCreate = async (data) => {
		console.log('[onCreate] callback', data);
		try {
			const ret = await authClient.post(`/admins`, data);
			console.log('[onCreate] ret', ret);
			toast.success('직원이 성공적으로 저장되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onCreate] error', e);
			toast.error('직원 저장에 실패했습니다');
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log('[onEdit] callback', data);
		try {
			if (_.isNil(data.adminId)) {
				throw new Error('adminId is required');
			}
			const ret = await authClient.put(`/admins/${data.adminId}`, _.omit(data, ['adminId']));
			console.log('[onEdit] ret', ret);
			toast.success(`직원이 성공적으로 수정되었습니다\n비밀번호: ${ret.data.data.password}`);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onEdit] error', e);
			toast.error('직원 수정에 실패했습니다');
		}
		return true;
	};

	const onDelete = async (data) => {
		setDeleteMemberPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteMember = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/admins/${deleteTarget.adminId}`);
			toast.success('직원이 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onDelete] error', e);
			toast.error('직원 삭제에 실패했습니다');
		} finally {
			setDeleteMemberPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const handleCancel = () => {
		setDeleteMemberPrompt(false);
		setInputValue('');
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
			{deleteMemberPrompt && (
				<Modal
					title="삭제 확인"
					onClose={() => setDeleteMemberPrompt(false)}
				>
					<div className="p-4 space-y-4">
						<p className="mb-4">삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
							<button
								onClick={handleCancel}
								className="px-4 py-2 border rounded"
							>
								취소
							</button>
							<button
								onClick={deleteMember}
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

export default AdminLists;
