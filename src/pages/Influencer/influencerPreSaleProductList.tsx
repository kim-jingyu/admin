import { STORE_DOMAIN } from 'common/config';
import { URI } from 'common/path';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { influencerPreSaleProductListColumns, influencerProductListColumns } from './productConfig';
import { useNavigate } from 'react-router-dom';
import { deleteInfluencerPreSaleProduct, getInfluencerPreSaleProductList, updateInfluencerPreSaleProductIsActive } from 'apis/influencer';
import Modal from 'components/Modal';
import ConfirmDeleteModal from 'utils/components/confirm-delete-modal';

export const InfluencerPreSaleProductList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [isDeleteProduct, setIsDeleteProduct] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);

	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			return getInfluencerPreSaleProductList(params);
		} catch (e) {
			console.error('[fetchData] error', e);
			toast.error('인플루언서 예약 상품 목록을 불러오는데 실패했습니다.');
		}
	};

	const updateActiveStatus = React.useCallback(async (influencerPreSaleProductId: number, isActive: boolean) => {
		try {
			await updateInfluencerPreSaleProductIsActive(influencerPreSaleProductId, isActive);
		} catch (error) {
			console.error('Failed to update influencer product active status:', error);
			setRefreshKey((v) => v + 1);
			toast.error('인플루언서 상품의 활성화 상태를 변경하지 못했습니다.');
		}
	}, []);

	const confirmDelete = async () => {
		if (!pendingDeleteId) {
			toast.error('삭제할 항목이 선택되지 않았습니다.');
			return;
		}
		if (inputValue.trim() !== '삭제합니다') {
			toast.warn('삭제를 진행하려면 "삭제합니다"를 정확히 입력해주세요.');
			return;
		}
		try {
			await deleteInfluencerPreSaleProduct({ influencerPreSaleProductId: pendingDeleteId });
			toast.success('삭제되었습니다.');
			handleCancel();
			setRefreshKey((v) => v + 1);
		} catch (e) {
			toast.error('인플루언서 예약 상품 삭제 실패했습니다.');
		}
	};

	const onDelete = async (row: { influencerPreSaleProductId: number }) => {
		const id = row?.influencerPreSaleProductId;
		if (!id) {
			toast.error('삭제할 항목 ID를 찾지 못했습니다.');
			return false;
		}
		setPendingDeleteId(Number(id));
		setIsDeleteProduct(true);
		return false;
	};

	const handleCancel = () => {
		setIsDeleteProduct(false);
		setInputValue('');
		setPendingDeleteId(null);
	};

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'task',
				label: '작업',
				visible: true,
				render: (value: any, field: any, row: any) => (
					<IconButton
						paddingClassName="px-2 py-1"
						onButtonClicked={() => {
							navigate(`${URI.INFLUENCER_PRE_SALE_PRODUCT_EDITOR}/${row.influencerPreSaleProductId}`);
						}}
					>
						<div className="text-xs">수정</div>
					</IconButton>
				),
			},
			{
				field: 'link',
				label: '이동',
				visible: true,
				render: (value: any, field: any, row: any) => (
					<IconButton
						paddingClassName="px-2 py-1"
						onButtonClicked={() => {
							window.open(`${STORE_DOMAIN}/pre-order/influencer/${row.influencerPreSaleProductId}`, '_blank');
						}}
					>
						<div className="text-xs">이동</div>
					</IconButton>
				),
			},
			/*
			{
				field: 'isActive',
				label: '활성화 상태',
				visible: true,
				align: 'center' as const,
				render: (_value, _field, row) => {
					const isActive = Boolean(row.isActive);
					console.log(isActive);
					return (
						<button
							type="button"
							onClick={() => {
								const newValue = !isActive;
								updateActiveStatus(row.influencerPreSaleProductId, newValue);
							}}
                            
							className={`px-3 py-2 rounded-md font-semibold transition-colors
					        ${isActive ? 'bg-pink-400 text-white' : 'bg-gray-200 text-gray-700'}
				             `}
						>
							{isActive ? '활성화' : '비활성화'}
						</button>
					);
				},
			},
            */
			...influencerPreSaleProductListColumns,
		],
		[navigate, updateActiveStatus],
	);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 예약 상품 목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					//	additionalParams={searchFilters}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_PRE_SALE_PRODUCT_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={20}
				/>
			</div>
			<ConfirmDeleteModal
				open={isDeleteProduct}
				inputValue={inputValue}
				onChangeInput={setInputValue}
				onCancel={handleCancel}
				onConfirm={confirmDelete}
			/>
		</Card>
	);
};
