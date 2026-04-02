import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { columns } from './bannerConfig';
import Modal from 'components/Modal';

const BannerListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [deleteBannerPrompt, setDeleteBannerPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/banners`, { params });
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
		try {
			const ret = await authClient.post(`/banners`, data);
			toast.success('배너가 성공적으로 저장되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onCreate] error', e);
			toast.error('배너 저장에 실패했습니다');
		}
		return true;
	};

	const onEdit = async (data) => {
		try {
			if (_.isNil(data.bannerId)) {
				throw new Error('bannerId is required');
			}
			const ret = await authClient.put(`/banners/${data.bannerId}`, _.omit(data, ['bannerId']));
			toast.success('배너가 성공적으로 수정되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onEdit] error', e);
			toast.error('배너 수정에 실패했습니다');
		}
		return true;
	};

	const onDelete = async (data) => {
		setDeleteBannerPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteBanner = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			const ret = await authClient.delete(`/banners/${deleteTarget.bannerId}`);
			toast.success('배너가 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onDelete] error', e);
			toast.error('배너 삭제에 실패했습니다');
		} finally {
			setDeleteBannerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const handleCancel = () => {
		setDeleteBannerPrompt(false);
		setInputValue('');
	};

	const columnInfosWithTask = [
		{
			field: 'task',
			label: '작업',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.BANNER_EDITOR}/${row.bannerId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: 'translationTask',
			label: '번역',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.BANNER_TRANSLATION_EDITOR}/${row.bannerId}`);
					}}
				>
					<div className="text-xs">번역</div>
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
			{deleteBannerPrompt && (
				<Modal
					title="삭제 확인"
					onClose={() => setDeleteBannerPrompt(false)}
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
								onClick={deleteBanner}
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

export default BannerListPage;
