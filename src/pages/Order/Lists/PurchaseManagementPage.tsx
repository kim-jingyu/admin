import authClient from 'apis/auth';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import Checkbox from 'components/Form/Checkbox';
import Modal from 'components/Modal';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { randomString } from 'utils/math';
import { columns } from './config';
import { ShippingCompanyType } from 'common/constant';
import { useProductParams } from 'contexts/ProductParamContext';
import { SellerSearchSelect } from 'components/Search/seller-search';
import { toast } from 'react-toastify';

const PurchaseManagementPage = () => {
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [showCancelModal, setShowCancelModal] = useState(false);
	const [cancelReason, setCancelReason] = useState('CHANGE_OF_MIND');
	const [notifyCustomer, setNotifyCustomer] = useState(true);
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [shippingCompanyType, setShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);
	const { productParams: additionalParams, setProductParams: setAdditionalParams } = useProductParams();
	const [selectedSeller, setSelectedSeller] = useState<any | null>(null);

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const cancelReasons = useMemo(
		() => [
			{ label: '단순변심', value: 'CHANGE_OF_MIND' },
			{ label: '주문 실수', value: 'MISTAKE' },
			{ label: '배송 지연', value: 'DELAY' },
			{ label: '상품 품절', value: 'SOLD_OUT' },
			{ label: '기타', value: 'ETC' },
		],
		[],
	);

	const onCheckboxChanged = useCallback(
		(checked: boolean, id: number) => {
			setSelectedIds((prev) => {
				const newSelectedIds = checked ? [...prev, id] : prev.filter((itemId) => itemId !== id);
				setIsAllSelected(newSelectedIds.length === allItemIds.length);
				return newSelectedIds;
			});
		},
		[allItemIds],
	);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'seller',
				label: '선택',
				visible: true,
				render: (value: any, field: string, row: any) => (
					<div className="flex space-x-1.5 items-center">
						<Checkbox
							checked={selectedIds.includes(row.orderItemId)}
							onChange={(checked) => onCheckboxChanged(checked, row.orderItemId)}
						/>
					</div>
				),
			},
			...columns,
		],
		[selectedIds, onCheckboxChanged],
	);

	useEffect(() => {
		setIsAllSelected(false);
		setSelectedIds([]);
	}, [refreshKey]);

	const toggleAll = useCallback(
		(checked: boolean) => {
			setIsAllSelected(checked);
			setSelectedIds(checked ? [...allItemIds] : []);
		},
		[allItemIds],
	);

	const handlePrepare = useCallback(async () => {
		if (selectedIds.length === 0) return toast.error('선택된 주문이 없습니다.');
		if (!window.confirm('선택한 주문을 상품 준비 중으로 처리하시겠습니까?')) return;
		try {
			await authClient.patch('/order-items/prepare', { orderItemIds: selectedIds });
			console.log('[PurchaseManagementPage] Prepare processed for orderItemIds:', selectedIds);
			toast.success('처리되었습니다.');
			setSelectedIds([]);
			setRefreshKey(randomString());
		} catch (error) {
			console.error('[PurchaseManagementPage] handlePrepare error:', error);
			toast.error('처리에 실패했습니다.');
		}
	}, [selectedIds]);

	const openCancelModal = useCallback(() => {
		if (selectedIds.length === 0) return toast.error('선택된 주문이 없습니다.');
		setShowCancelModal(true);
	}, [selectedIds]);

	const submitCancelRequest = useCallback(async () => {
		try {
			await authClient.patch('/order-items/cancel-request', {
				orderItemIds: selectedIds,
				reason: cancelReason,
				notifyCustomer,
			});
			console.log('[PurchaseManagementPage] Cancel request submitted for orderItemIds:', selectedIds);
			toast.success('취소 요청이 접수되었습니다.');
			setSelectedIds([]);
			setShowCancelModal(false);
			setRefreshKey(randomString());
		} catch (error) {
			console.error('[PurchaseManagementPage] submitCancelRequest error:', error);
			toast.error('취소 요청에 실패했습니다.');
		}
	}, [selectedIds, cancelReason, notifyCustomer]);

	const customFetchData = useCallback((items: any[]) => {
		const ids = items.map((item) => item.orderItemId);
		setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));
		return items;
	}, []);

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		params.set('status', 'PAID');
		if (shippingCompanyType) {
			params.set('shippingCompanyType', shippingCompanyType);
		}
		if (additionalParams?.sellerId) {
			params.set('sellerId', additionalParams.sellerId.toString());
		}
		return `/order-items/excel?${params.toString()}`;
	}, [shippingCompanyType, additionalParams]);

	const fetchDataUrl = useMemo(() => {
		const params = new URLSearchParams();
		params.set('status', 'PAID');
		if (additionalParams?.sellerId) {
			params.set('sellerId', additionalParams.sellerId.toString());
		}
		return `/order-items?${params.toString()}`;
	}, [additionalParams]);

	return (
		<Card>
			<div className="p-4">
				<PageTitle>발주 관리</PageTitle>
				<SellerSearchSelect
					selectedSeller={selectedSeller}
					onSellerChange={(seller) => {
						if (seller) {
							const mapped = {
								...seller,
								value: seller.sellerId,
								name: seller.name,
							};
							setSelectedSeller(mapped);
							setAdditionalParams((prev) => ({
								...prev,
								sellerId: mapped.value,
							}));
						} else {
							setSelectedSeller(null);
							setAdditionalParams((prev) => {
								const { sellerId, ...rest } = prev;
								return rest;
							});
						}
						setRefreshKey(Date.now().toString());
					}}
				/>
				<div className="flex gap-2 mb-4 mt-4">
					<button
						className="bg-blue-500 text-white px-4 py-2 rounded"
						onClick={handlePrepare}
					>
						상품 준비 중 처리
					</button>
					<button
						className="bg-red-500 text-white px-4 py-2 rounded"
						onClick={openCancelModal}
					>
						주문취소 접수 처리
					</button>
				</div>
				<GeneralTaskList
					additionalParams={additionalParams}
					columns={columnInfosWithTask}
					fetchDataUrl={fetchDataUrl}
					filters={[]}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl={downloadUrl}
					excelFileName="purchase-management.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					isStickyFirstCol={true}
					customFetchData={customFetchData}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
				>
					<div className="flex justify-end space-x-2">
						<div>
							<Button onButtonClicked={() => toggleAll(!isAllSelected)}>{isAllSelected ? '전체선택 해제' : '전체선택'}</Button>
						</div>
					</div>
				</GeneralTaskList>
			</div>
			{showCancelModal && (
				<Modal
					title="주문취소 접수"
					onClose={() => setShowCancelModal(false)}
				>
					<div className="p-4">
						<label className="block mb-2">취소 사유</label>
						<select
							className="w-full border p-2 rounded mb-4"
							value={cancelReason}
							onChange={(e) => setCancelReason(e.target.value)}
						>
							{cancelReasons.map((r) => (
								<option
									key={r.value}
									value={r.value}
								>
									{r.label}
								</option>
							))}
						</select>
						<label className="block mb-2">구매자에게 안내</label>
						<input
							type="checkbox"
							className="mb-4"
							checked={notifyCustomer}
							onChange={(e) => setNotifyCustomer(e.target.checked)}
						/>
						<div className="flex justify-end gap-2">
							<button
								onClick={() => setShowCancelModal(false)}
								className="px-4 py-2 border rounded"
							>
								취소
							</button>
							<button
								onClick={submitCancelRequest}
								className="px-4 py-2 bg-red-500 text-white rounded"
							>
								확인
							</button>
						</div>
					</div>
				</Modal>
			)}
			{showDownloadModal && (
				<Modal
					title="택배사 유형 입력"
					onClose={() => setShowDownloadModal(false)}
				>
					<div className="p-4 space-y-4">
						<label className="block">
							<span className="text-sm font-medium text-gray-700">배송사 타입</span>
							<select
								className="mt-1 block w-full border border-gray-300 rounded px-3 py-2"
								value={shippingCompanyType}
								onChange={(e) => setShippingCompanyType(e.target.value as ShippingCompanyType)}
							>
								<option value="">선택하세요</option>
								{Object.values(ShippingCompanyType).map((type) => (
									<option
										key={type}
										value={type}
									>
										{type}
									</option>
								))}
							</select>
						</label>
						<button
							className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
							disabled={!shippingCompanyType}
							onClick={() => {
								setShowDownloadModal(false);
								setTriggerDownload(true);
							}}
						>
							확인
						</button>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default PurchaseManagementPage;
