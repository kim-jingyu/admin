import authClient from 'apis/auth';
import { ShippingCompanyType } from 'common/constant';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import Checkbox from 'components/Form/Checkbox';
import Modal from 'components/Modal';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { randomString } from 'utils/math';
import { columns } from './config';
import { toast } from 'react-toastify';
import SpinnerMedium from 'components/Spinner/Medium';

const ShippingManagementPage = () => {
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [downloadShippingCompanyType, setDownloadShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);
	const [isSavingOne, setIsSavingOne] = useState(false);
	const [orderToItemsMap, setOrderToItemsMap] = useState<Map<number, number[]>>(new Map());
	const [itemToOrderMap, setItemToOrderMap] = useState<Map<number, number>>(new Map());
	const [itemToSellerMap, setItemToSellerMap] = useState<Map<number, { sellerId: number; sellerName: string }>>(new Map());

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const onCheckboxChanged = useCallback(
		(checked: boolean, orderId: number) => {
			setSelectedIds((prev) => {
				const orderItemIds = orderToItemsMap.get(orderId);
				const newSelected = checked
					? Array.from(new Set([...prev, ...orderItemIds]))
					: prev.filter((orderItemId) => !orderItemIds.includes(orderItemId));
				setIsAllSelected(newSelected.length === allItemIds.length);
				return newSelected;
			});
		},
		[orderToItemsMap, allItemIds.length],
	);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'task',
				label: '선택',
				visible: true,
				render: (value: any, field: string, row: any) => (
					<div className="flex space-x-1.5 items-center">
						<Checkbox
							checked={selectedIds.includes(row.orderItemId)}
							onChange={(checked) => onCheckboxChanged(checked, row.order.orderId)}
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


	const handleCancelRequest = useCallback(async () => {
		if (selectedIds.length === 0) return alert('선택된 주문이 없습니다.');
		try {
			await authClient.patch('/order-items/cancel-request', {
				orderItemIds: selectedIds,
				reason: 'SOLD_OUT',
				notifyCustomer: true,
			});
			console.log('[ShippingManagementPage] Cancel request processed for orderItemIds:', selectedIds);
			toast.success('취소 요청 처리 완료');
			setRefreshKey(randomString());
		} catch (error) {
			console.error('[ShippingManagementPage] handleCancelRequest error:', error);
			toast.error('취소 요청 처리 실패');
		}
	}, [selectedIds]);

	const handleRollback = useCallback(async () => {
		if (selectedIds.length === 0) return alert('선택된 주문이 없습니다.');
		try {
			await authClient.patch('/order-items/rollback-to-paid', { orderItemIds: selectedIds });
			console.log('[ShippingManagementPage] Rolled back to paid for orderItemIds:', selectedIds);
			toast.success('발주 관리로 되돌렸습니다.');
			setRefreshKey(randomString());
		} catch (error) {
			console.error('[ShippingManagementPage] handleRollback error:', error);
			toast.error('발주 관리로 되돌리기 실패');
		}
	}, [selectedIds]);


	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		params.set('status', 'PREPARING');
		if (downloadShippingCompanyType) {
			params.set('shippingCompanyType', downloadShippingCompanyType);
		}
		return `/order-items/excel?${params.toString()}`;
	}, [downloadShippingCompanyType]);

	const createTracxlogisOrder = async () => {
		if (!selectedIds || selectedIds.length === 0) {
			toast.error('배송 처리할 주문 건을 선택해주세요.');
			return;
		}
		if (isSavingOne) return;
		
		// 선택된 주문 항목들의 seller 정보 확인
		const sellerMap = new Map<number, { sellerId: number; sellerName: string }>();
		for (const orderItemId of selectedIds) {
			const seller = itemToSellerMap.get(orderItemId);
			if (seller) {
				sellerMap.set(seller.sellerId, seller);
			}
		}

		// 여러 판매자의 주문이 섞여있는 경우 경고
		if (sellerMap.size > 1) {
			const sellerNames = Array.from(sellerMap.values()).map(s => s.sellerName).join(', ');
			toast.warning(`여러 판매자의 주문이 선택되어 있습니다. (${sellerNames}) 같은 판매자의 주문만 선택해주세요.`);
			return;
		}

		if (sellerMap.size === 0) {
			toast.error('판매자 정보를 찾을 수 없습니다.');
			return;
		}

		const sellerId = Array.from(sellerMap.values())[0].sellerId;
		const orderIds = Array.from(new Set(selectedIds.map((orderItemId) => itemToOrderMap.get(orderItemId))));

		setIsSavingOne(true);
		try {
			const response = await authClient.post('/shipping/tracxlogis/orders', { orderIds, sellerId }, { timeout: 60000 });
			const data = response.data.data;
			if (data.errors?.length > 0) {
				console.warn('일부 주문 실패:', data.errors);
				data.errors.map((error: any) => {
					toast.warn(`${error.orderItemId}번 상품은 ${error.message}의 이유로 Tracxlogis 주문 및 송장 생성에 실패했습니다.`);
				});
			}

			if (data.errors?.length === selectedIds.length) {
				throw new Error(data.errors.map((error: any) => `${error.orderItemId}-${error.message}`).join(', '));
			}

			const byteCharacters = atob(data.pdf.replace(/\s/g, ''));
			const byteNumbers = new Array(byteCharacters.length);
			for (let i = 0; i < byteCharacters.length; i++) {
				byteNumbers[i] = byteCharacters.charCodeAt(i);
			}
			const byteArray = new Uint8Array(byteNumbers);

			const pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
			const downloadUrl = URL.createObjectURL(pdfBlob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = `송장출력지_${Date.now()}.pdf`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(downloadUrl);
			toast.success('Tracxlogis 주문 및 송장 생성이 완료되었습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			if (error instanceof Error) {
				console.error('Tracxlogis 주문 및 송장 생성 실패:', error.stack);
				toast.error(`Tracxlogis 주문 및 송장 생성 실패: ${error.message}`);
			} else {
				toast.error('Tracxlogis 주문 및 송장 생성에 실패했습니다.');
			}
		} finally {
			setIsSavingOne(false);
		}
	};

	const sentence = `• Tracxlogis 주문 생성하기 버튼을 누르면 자동으로 송장 번호가 입력되며, 배송이 시작되면 상품 준비 중 상태에서 자동으로 배송중 처리가 됩니다. • 동일 주문번호의 상품은 주문 상태가 일괄 변경되며, 송장(운송장)은 1개만 발행됩니다.`;

	const formatted = sentence
		.split('.')
		.filter((s) => s.trim() !== '')
		.map((s, i) => (
			<React.Fragment key={i}>
				{s.trim()}.<br />
			</React.Fragment>
		));

	return (
		<Card>
			<div className="p-4">
				<PageTitle>발송 관리</PageTitle>
				<div className="mb-4 bg-yellow-50 border border-yellow-300 rounded-md p-4">
					<div className="flex">
						<div className="ml-3">
							<p className="text-sm font-medium text-yellow-800">{formatted}</p>
						</div>
					</div>
				</div>
				<div className="flex gap-2 mb-4">
					<button
						className="bg-yellow-500 text-white px-4 py-2 rounded disabled:opacity-50"
						onClick={createTracxlogisOrder}
						disabled={isSavingOne}
					>
						{isSavingOne ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
					</button>
					<button
						className="bg-red-500 text-white px-4 py-2 rounded"
						onClick={handleCancelRequest}
					>
						주문취소 접수 처리
					</button>
					<button
						className="bg-green-500 text-white px-4 py-2 rounded"
						onClick={handleRollback}
					>
						발주 관리로 되돌리기
					</button>
				</div>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items?status=PREPARING"
					filters={[]}
					excelDownloadUrl={downloadUrl}
					excelFileName="shipping-management.xlsx"
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					randomKeyExternal={refreshKey}
					windowSize={20}
					isStickyFirstCol={true}
					customFetchData={(items: any[]) => {
						const ids = items.map((item) => item.orderItemId);
						const newOrderToItemsMap = new Map<number, number[]>();
						const newItemToOrderMap = new Map<number, number>();
						const newItemToSellerMap = new Map<number, { sellerId: number; sellerName: string }>();

						for (const item of items) {
							const orderId = Number(item.order.orderId);
							const orderItemId = Number(item.orderItemId);
							if (!newOrderToItemsMap.has(orderId)) {
								newOrderToItemsMap.set(orderId, []);
							}
							newOrderToItemsMap.get(orderId)?.push(orderItemId);
							newItemToOrderMap.set(orderItemId, orderId);
							
							// seller 정보 저장
							if (item.seller) {
								newItemToSellerMap.set(orderItemId, {
									sellerId: Number(item.seller.sellerId),
									sellerName: item.seller.name || '',
								});
							}
						}

						setOrderToItemsMap(newOrderToItemsMap);
						setItemToOrderMap(newItemToOrderMap);
						setItemToSellerMap(newItemToSellerMap);
						setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));
						return items;
					}}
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
								value={downloadShippingCompanyType}
								onChange={(e) => setDownloadShippingCompanyType(e.target.value as ShippingCompanyType)}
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
							className="mt-2 px-4 py-2 bg-blue-600 text-white rounded disabled:opacity-50"
							disabled={!downloadShippingCompanyType}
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

export default ShippingManagementPage;
