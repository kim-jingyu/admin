import { AdminClient } from 'apis/admin';
import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import Select from 'components/Form/Select';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { applySellerSelectable } from 'utils/helper';
import { managerListColumns } from './config';
import { SellerSearchSelect } from 'components/Search/seller-search';
import Modal from 'components/Modal';

interface FilterParams {
	searchText?: string;
	sellerId?: number;
	page: number;
	limit: number;
}

const ManagerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [sellerInfos, setSellerInfos] = useState([]);
	const [searchText, setSearchText] = useState(null);
	const [selectedSeller, setSelectedSeller] = useState(null);
	const [deleteManagerPrompt, setDeleteManagerPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const navigate = useNavigate();

	useEffect(() => {
		AdminClient.getSellerInfos().then((infos) => {
			setSellerInfos(infos);
		});
	}, []);

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};

				if (searchText) {
					params.searchText = searchText;
				}

				if (selectedSeller && selectedSeller.value !== '') {
					params.sellerId = selectedSeller.value;
				}

				const ret = await authClient.get(`/managers`, { params });
				return {
					items: ret.data.data.items,
					page: ret.data.data.page,
					total: ret.data.data.total,
				};
			} catch (e) {
				console.error('[fetchData] error', e);
				return voidPagingTableData;
			}
		},
		[searchText, selectedSeller],
	);

	const onCreate = useCallback(async (data) => {
		try {
			const ret = await authClient.post(`/managers`, { ...data, sellerId: data.seller });
			toast.success('매니저 등록에 성공하였습니다.');
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onCreate] error', e);
			toast.error('매니저 등록에 실패하였습니다. ' + e.response?.data?.message);
		}
		return true;
	}, []);

	const onEdit = useCallback(async (data) => {
		try {
			if (_.isNil(data.managerId)) {
				throw new Error('managerId is required');
			}
			const ret = await authClient.put(`/managers/${data.managerId}`, {
				..._.omit(data, ['managerId']),
				sellerId: data.seller,
			});
			if (ret.data?.data?.password) {
				toast.success(`매니저 정보가 수정되었습니다. 새로운 임시 비밀번호는 ${ret.data?.data?.password} 입니다.`);
			} else {
				toast.success('매니저 정보가 수정되었습니다.');
			}
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onEdit] error', e);
			toast.error('매니저 정보 수정에 실패하였습니다. ' + e.response?.data?.message);
		}
		return true;
	}, []);

	const onDelete = async (data) => {
		setDeleteManagerPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteManager = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			const ret = await authClient.delete(`/managers/${deleteTarget.managerId}`);
			toast.success('매니저가 삭제되었습니다.');
			setSelectedSeller(null);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onDelete] error', e);
			toast.error('매니저 삭제에 실패하였습니다. ' + e.response?.data?.message);
		} finally {
			setDeleteManagerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const handleCancel = () => {
		setDeleteManagerPrompt(false);
		setInputValue('');
	};

	const columnInfoWithSelectable = applySellerSelectable(managerListColumns, sellerInfos);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>매니저목록</PageTitle>
				<SellerSearchSelect
					selectedSeller={selectedSeller}
					onSellerChange={(seller) => {
						if (seller) {
							const mapped = {
								name: seller.name,
								value: seller.sellerId,
								email: seller.email,
								...seller,
							};
							setSelectedSeller(mapped);
						} else {
							setSelectedSeller(null);
						}
						setRefreshKey(_.uniqueId());
					}}
				/>
				<PagingTable
					refreshKey={refreshKey}
					// refreshKey={selectedSeller?.value?.toString() ?? ""}
					fetchData={fetchData}
					columns={columnInfoWithSelectable}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
					windowSize={20}
				/>
			</div>

			{deleteManagerPrompt && (
				<Modal
					title="삭제 확인"
					onClose={() => setDeleteManagerPrompt(false)}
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
								onClick={deleteManager}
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

export default ManagerList;
