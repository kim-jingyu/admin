import { STORE_DOMAIN } from 'common/config';
import { URI } from 'common/path';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { influencerPreSaleProductListColumns, influencerProductListColumns } from './productConfig';
import { useNavigate } from 'react-router-dom';
import { deleteInfluencerPreSaleProduct, getInfluencerPreSaleProductList, updateInfluencerPreSaleProductIsActive } from 'apis/influencer';
import ConfirmDeleteModal from 'utils/components/confirm-delete-modal';
import { ActiveToggleButton } from 'utils/components/active-toggle-button';
import { CommonTableFilterBar } from 'utils/components/CommonTableFilterBar';

type ActivePatchMap = Record<number, boolean>;

type FilterParams = {
	influencerName?: string;
	productName?: string;
};

export const InfluencerPreSaleProductList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [isDeleteProduct, setIsDeleteProduct] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [pendingDeleteId, setPendingDeleteId] = useState<number | null>(null);
	const [activePatch, setActivePatch] = useState<ActivePatchMap>({});
	const [activeLoading, setActiveLoading] = useState<Record<number, boolean>>({});
	const [filters, setFilters] = useState<FilterParams>({
		influencerName: '',
		productName: '',
	});
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number, additionalParams?: FilterParams) => {
		try {
			const params = {
				page,
				limit,
				...(additionalParams ?? {}),
			};
			return getInfluencerPreSaleProductList(params);
		} catch (e) {
			console.error('[fetchData] error', e);
			toast.error('인플루언서 예약 상품 목록을 불러오는데 실패했습니다.');
		}
	};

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

	const updateActiveStatus = useCallback(
		async (nextIsActive: boolean, influencerPreSaleProductId: number) => {
			if (activeLoading[influencerPreSaleProductId]) return;
			setActiveLoading((prev) => ({ ...prev, [influencerPreSaleProductId]: true }));
			setActivePatch((prev) => ({ ...prev, [influencerPreSaleProductId]: nextIsActive }));
			try {
				await updateInfluencerPreSaleProductIsActive(influencerPreSaleProductId, nextIsActive);
			} catch (error) {
				setActivePatch((prev) => {
					const copied = { ...prev };
					delete copied[influencerPreSaleProductId];
					return copied;
				});
				toast.error('インフルエンサー予約商品のアクティベーションステータスの変更に失敗しました。'); // 인플루언서 예약 상품 활성화 상태 변경에 실패했습니다.
			} finally {
				setActiveLoading((prev) => ({ ...prev, [influencerPreSaleProductId]: false }));
			}
		},
		[activeLoading],
	);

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
	const filterInitialValue = useMemo(() => ({ influencerName: '', productName: '' }), []);
	const additionalParams = useMemo(() => {
		return {
			influencerName: filters.influencerName.trim() || undefined,
			productName: filters.productName.trim() || undefined,
		};
	}, [filters]);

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
			{
				field: 'isActive',
				label: '활성화상태',
				visible: true,
				align: 'center' as const,
				render: (value, field, row) => {
					const id = row.influencerPreSaleProductId;
					const currentIsActive = activePatch[id] ?? row.isActive;
					const loading = !!activeLoading[id];
					return (
						<ActiveToggleButton
							isActive={currentIsActive}
							loading={loading}
							onClick={() => updateActiveStatus(!currentIsActive, id)}
						/>
					);
				},
			},
			...influencerPreSaleProductListColumns,
		],
		[navigate, updateActiveStatus],
	);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 예약 상품 목록</PageTitle>
				<CommonTableFilterBar<FilterParams>
					className="mb-3"
					initialValue={filterInitialValue}
					fields={[
						{ type: 'text', key: 'influencerName', label: '인플루언서', placeholder: '이름', widthClassName: 'w-56' },
						{ type: 'text', key: 'productName', label: '상품명', placeholder: '상품명', widthClassName: 'w-56' },
					]}
					onChange={(v) => setFilters(v)}
					onApply={() => setRefreshKey((v) => v + 1)}
					onReset={() => {
						setFilters({ influencerName: '', productName: '' });
						setRefreshKey((v) => v + 1);
					}}
				/>

				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					additionalParams={additionalParams}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_PRE_SALE_PRODUCT_EDITOR}
					isCrudable={true}
					isEditable={false}
					isDeletable={false}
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
