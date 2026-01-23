import authClient from 'apis/auth';
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from 'common/labels';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import Modal from 'components/Modal';
import { formatDateTime } from 'components/Table/Simple/presets';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useMemo, useState } from 'react';
import { columns } from './config';
import { OrderItemStatus, OrderItemStatuses } from '../../../common/enums';
import { toast } from 'react-toastify';
import { ShippingCompanyType, ShippingCompany } from 'common/constant';
import { useProductParams } from 'contexts/ProductParamContext';
import { SellerSearchSelect } from 'components/Search/seller-search';
import Input from '../../../components/Form/Input';
import Button from '../../../components/Form/Button';
import { isYesterday } from '../../../utils/date';
import { RedeliveryRequest } from '../../../share/dto/redelivery/redelivery.request';
import { AxiosError, HttpStatusCode } from 'axios';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';
import _ from 'lodash';

interface ShippingHistory {
	orderItemId: number;
	trackingNumber: string;
	statusCode: string;
	statusDesc: string;
	deliveryCompanyCode: string;
	deliveryCompanyName: string;
	packingNo: string;
	refOrderNo: string;
	statusDate: Date;
}

const OrderListPage = () => {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [actions, setActions] = useState<any[]>([]);
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([]);
	const [shippingHistories, setShippingHistories] = useState<ShippingHistory[]>([]);
	const [showHistoryModal, setShowHistoryModal] = useState<boolean>();
	const [shippingCompanyType, setShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);
	const { productParams: additionalParams, setProductParams: setAdditionalParams } = useProductParams();
	const [selectedSeller, setSelectedSeller] = useState<any | null>(null);
	const [showUpdateShipmentModal, setShowUpdateShipmentModal] = useState(false);
	const [refundAmount, setRefundAmount] = useState<string | null>(null);
	const [showRefundAmountModal, setShowRefundAmountModal] = useState(false);
	const [pendingAction, setPendingAction] = useState<OrderItemStatus>();
	const [showAccountTransferCompleteModal, setShowAccountTransferCompleteModal] = useState(false);
	const [showAccountTransferExpireModal, setShowAccountTransferExpireModal] = useState(false);
	const [showSyncTrackingModal, setShowSyncTrackingModal] = useState(false);
	const [syncTrackingData, setSyncTrackingData] = useState({
		mbrNumber: '',
		orderDate: '',
	});
	const [selectedSyncSeller, setSelectedSyncSeller] = useState<any | null>(null);
	const [isSyncing, setIsSyncing] = useState(false);
	const [showTrackingUpdateModal, setShowTrackingUpdateModal] = useState(false);
	const [trackingNumberForUpdate, setTrackingNumberForUpdate] = useState('');
	const [shippingCompanyForUpdate, setShippingCompanyForUpdate] = useState<ShippingCompany>(ShippingCompany.JP_POST);
	const [shippingCompanyTypeForUpdate, setShippingCompanyTypeForUpdate] = useState<ShippingCompanyType>(ShippingCompanyType.TRACXLOGIS);

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const FILTERS = useMemo(
		() => [
			{
				label: '상태',
				field: 'status',
				items: [
					{ name: '모든 상태', value: '' },
					{ name: '입금대기중', value: 'PAYMENT_WAITING' },
					{ name: '기간 만료', value: 'PAYMENT_EXPIRED' },
					{ name: '결제 완료', value: 'PAID' },
					{ name: '배송 대기', value: 'PREPARING' },
					{ name: '배송 중', value: 'SHIPPED' },
					{ name: '배송 완료', value: 'DELIVERED' },
					{ name: '구매 확정', value: 'CONFIRMED' },
					{ name: '취소 완료', value: 'CANCELED' },
					{ name: '반품 완료', value: 'RETURNED' },
					{ name: '교환 완료', value: 'EXCHANGED' },
				],
			},
		],
		[],
	);

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		if (shippingCompanyType) {
			params.set('shippingCompanyType', shippingCompanyType);
		}
		return `/order-items/excel?${params.toString()}`;
	}, [shippingCompanyType]);

	// Memoize columnInfosWithTask

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);

		try {
			const res = await authClient.get(`/order-items/${row.orderItemId}/actions`);
			console.log('[OrderListPage] Fetched actions for orderItemId:', row.orderItemId, res.data.data);
			setActions(res.data.data || []);
		} catch (err) {
			console.error('[OrderListPage] Failed to fetch actions:', err);
			alert('상세 정보를 불러오는 데 실패했습니다.');
		}
	}, []);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'task',
				label: '작업',
				visible: true,
				render: (_value: any, _field: string, row: any) => (
					<div className="flex items-center space-x-1.5">
						<IconButton
							paddingClassName="px-2 py-1"
							onButtonClicked={() => openDetailModal(row)}
						>
							<div className="text-xs">상세보기</div>
						</IconButton>
					</div>
				),
				align: 'center' as const,
			},
			...columns,
		],
		[openDetailModal],
	);

	const statusActionMap: Record<OrderItemStatus, OrderItemStatus[]> = {
		[OrderItemStatus.PAID]: [OrderItemStatus.CANCEL_REQUESTED],
		[OrderItemStatus.PREPARING]: [OrderItemStatus.CANCEL_REQUESTED],
		[OrderItemStatus.DELIVERED]: [
			OrderItemStatus.RETURN_REQUESTED,
			OrderItemStatus.EXCHANGE_REQUESTED,
			OrderItemStatus.GET_SHIPPING_HISTORY,
			OrderItemStatus.CONFIRMED,
			OrderItemStatus.REDELIVERY,
		],
		[OrderItemStatus.CANCEL_REQUESTED]: [OrderItemStatus.CANCELED_PENDING, OrderItemStatus.CANCEL_CHANGE_REASON, OrderItemStatus.CANCEL_WITHDRAW],
		[OrderItemStatus.CANCELED_PENDING]: [OrderItemStatus.CANCELED],
		[OrderItemStatus.RETURN_REQUESTED]: [
			OrderItemStatus.RETURN_PICKUP_PENDING,
			OrderItemStatus.RETURN_CHANGE_REASON,
			OrderItemStatus.RETURN_WITHDRAW,
		],
		[OrderItemStatus.RETURN_PICKUP_PENDING]: [OrderItemStatus.RETURNED_PENDING],
		[OrderItemStatus.RETURNED_PENDING]: [OrderItemStatus.RETURNED],
		[OrderItemStatus.EXCHANGE_REQUESTED]: [
			OrderItemStatus.EXCHANGE_PICKUP_PENDING,
			OrderItemStatus.EXCHANGE_CHANGE_REASON,
			OrderItemStatus.EXCHANGE_WITHDRAW,
		],
		[OrderItemStatus.EXCHANGE_PICKUP_PENDING]: [OrderItemStatus.EXCHANGE_REDELIVERY],
		[OrderItemStatus.PENDING]: [],
		[OrderItemStatus.PAYMENT_WAITING]: [OrderItemStatus.PAYMENT_COMPLETED, OrderItemStatus.PAYMENT_EXPIRED],
		[OrderItemStatus.PAYMENT_EXPIRED]: [OrderItemStatus.PAYMENT_COMPLETED],
		[OrderItemStatus.PAYMENT_COMPLETED]: [],
		[OrderItemStatus.SHIPPED]: [OrderItemStatus.GET_SHIPPING_HISTORY],
		[OrderItemStatus.CONFIRMED]: [],
		[OrderItemStatus.CANCELED]: [OrderItemStatus.CANCEL_WITHDRAW],
		[OrderItemStatus.CANCEL_CHANGE_REASON]: [],
		[OrderItemStatus.CANCEL_WITHDRAW]: [],
		[OrderItemStatus.RETURNED]: [OrderItemStatus.RETURN_WITHDRAW],
		[OrderItemStatus.RETURN_CHANGE_REASON]: [],
		[OrderItemStatus.RETURN_WITHDRAW]: [],
		[OrderItemStatus.EXCHANGED]: [OrderItemStatus.EXCHANGE_WITHDRAW],
		[OrderItemStatus.EXCHANGE_CHANGE_REASON]: [],
		[OrderItemStatus.EXCHANGE_WITHDRAW]: [],
		[OrderItemStatus.EXCHANGE_REDELIVERY]: [OrderItemStatus.EXCHANGE_WITHDRAW],
		[OrderItemStatus.DELIVERY_FAILED]: [],
		[OrderItemStatus.GET_SHIPPING_HISTORY]: [],
		[OrderItemStatus.REDELIVERY]: [],
	};

	const getAvailableAdminActions = useCallback((status: OrderItemStatus): OrderItemStatus[] => statusActionMap[status] ?? [], [statusActionMap]);

	const patchAndAlert = async (url: string, data: any, message: string) => {
		await authClient.patch(url, data);
		toast.success(message);
	};

	const promptAndPatch = async (message: string, url: string, orderItemId: number, key: string) => {
		const input = prompt(message);
		if (!input) return;
		await patchAndAlert(url, { orderItemId, [key]: input, reason: '관리자에 의해 취소 철회됨' }, '처리가 완료되었습니다.');
	};

	const retrieveShippingHistory = async (orderItemId: number) => {
		try {
			const response = await authClient.get(`/shipping/${orderItemId}`);
			const data = response.data.data;
			if (response.status === 200) {
				setShippingHistories(data);
			}
		} catch (err) {
			console.error('[DeliveryManagementPage] Failed to get shipping status history:', err);
			setShippingHistories([]);
			toast.error(err.response.data.message);
		} finally {
			setShowHistoryModal(true);
			setRefreshKey(Date.now().toString());
		}
	};

	const requestRedelivery = async (orderItemId: number, userId: string) => {
		const request: RedeliveryRequest = {
			orderItemId,
			productId: selectedDetailItem?.product?.id,
			combinationId: selectedDetailItem?.attributeCombination?.id,
			sellerId: selectedDetailItem?.seller?.sellerId,
			userId,
			recipientName: selectedDetailItem.recipientName,
			recipientHuriName: selectedDetailItem.recipientHuriName,
			recipientEmail: selectedDetailItem.recipientEmail,
			phoneNumber: selectedDetailItem.recipientPhone,
			shippingAddress: selectedDetailItem.shippingAddress,
			shippingAddressDetail: selectedDetailItem.shippingAddressDetail,
			shippingAddressZipCode: selectedDetailItem.shippingAddressZipCode,
			quantity: selectedDetailItem.quantity,
			shippingCompanyType: selectedDetailItem.shippingCompanyType as ShippingCompanyType,
		};

		const response = await authClient.post('/redelivery-items', request);
		if (response.status === 201) toast.success('재배송 처리되었습니다.');
	};

	const handleAdminAction = useCallback(
		async (action: OrderItemStatus, orderItemId: number, userId: string) => {
			try {
				switch (action) {
					case OrderItemStatus.REDELIVERY:
						await requestRedelivery(orderItemId, userId);
						break;

					case OrderItemStatus.CANCEL_REQUESTED:
						await patchAndAlert('/order-items/cancel/request', { orderItemId }, '취소 요청 상태로 변경되었습니다.');
						break;

					case OrderItemStatus.CANCELED_PENDING:
						await patchAndAlert('/order-items/cancel/refund-approve', { orderItemId: orderItemId }, '취소 승인 요청이 처리되었습니다.');
						break;

					case OrderItemStatus.CANCELED:
						await patchAndAlert(
							'/order-items/cancel/refund-complete',
							{ orderItemId, refundAmount: Number(refundAmount) },
							'취소 완료되었습니다.',
						);
						break;

					case OrderItemStatus.RETURN_REQUESTED:
						await patchAndAlert('/order-items/return/request', { orderItemId }, '반품 요청 상태로 변경되었습니다.');
						break;

					case OrderItemStatus.RETURN_PICKUP_PENDING:
						await patchAndAlert(
							'/order-items/return/request-pickup',
							{ orderItemIds: [orderItemId] },
							'반품 수거 요청이 처리되었습니다.',
						);
						break;

					case OrderItemStatus.RETURNED_PENDING:
						await patchAndAlert(
							'/order-items/return/request-refund',
							{ orderItemIds: [orderItemId] },
							'반품 승인 요청이 처리되었습니다.',
						);
						break;

					case OrderItemStatus.RETURNED:
						await patchAndAlert('order-items/return/complete', { orderItemIds: [orderItemId] }, '반품 완료되었습니다.');
						break;

					case OrderItemStatus.CONFIRMED:
						await patchAndAlert(
							'/order-items/confirm',
							{ userId, updateConfirmHoldDto: { orderItemIds: [orderItemId], confirmHold: false } },
							'구매 확정이 완료되었습니다.',
						);
						break;

					case OrderItemStatus.EXCHANGE_REQUESTED:
						await patchAndAlert('/order-items/exchange/request', { orderItemId }, '교환 요청 상태로 변경되었습니다.');
						break;

					case OrderItemStatus.EXCHANGE_PICKUP_PENDING:
						await patchAndAlert(
							'/order-items/exchange/request-pickup',
							{ orderItemIds: [orderItemId] },
							'교환 수거 요청이 처리되었습니다.',
						);
						break;

					case OrderItemStatus.PAYMENT_COMPLETED:
						setShowAccountTransferCompleteModal(true);
						break;

					case OrderItemStatus.PAYMENT_EXPIRED:
						setShowAccountTransferExpireModal(true);
						break;

					case OrderItemStatus.EXCHANGE_REDELIVERY: {
						const trackingNumber = prompt('운송장 번호를 입력하세요:');
						const shippingCompanyType = prompt('택배사 유형을 입력하세요:');
						const shippingCompany = prompt('택배사를 입력하세요:');
						if (!trackingNumber || !shippingCompany) return;
						await patchAndAlert(
							'/order-items/exchange/reship',
							{
								orderItemId,
								trackingNumber,
								shippingCompany,
								shippingCompanyType,
							},
							'재배송 입력이 완료되었습니다.',
						);
						break;
					}

					case OrderItemStatus.GET_SHIPPING_HISTORY: {
						await retrieveShippingHistory(orderItemId);
						break;
					}

					case OrderItemStatus.CANCEL_CHANGE_REASON:
						await promptAndPatch(
							'변경할 사유 코드를 입력하세요 (예: CHANGE_OF_MIND):',
							'/order-items/cancel/change-reason',
							orderItemId,
							'reason',
						);
						break;

					case OrderItemStatus.RETURN_CHANGE_REASON:
						await promptAndPatch(
							'변경할 사유 코드를 입력하세요 (예: CHANGE_OF_MIND):',
							'/order-items/return/change-reason',
							orderItemId,
							'reason',
						);
						break;

					case OrderItemStatus.EXCHANGE_CHANGE_REASON:
						await promptAndPatch(
							'변경할 사유 코드를 입력하세요 (예: CHANGE_OF_MIND):',
							'/order-items/exchange/change-reason',
							orderItemId,
							'reason',
						);
						break;

					case OrderItemStatus.CANCEL_WITHDRAW:
						await promptAndPatch('철회 사유를 입력하세요:', '/order-items/cancel/withdraw', orderItemId, 'reason');
						break;

					case OrderItemStatus.RETURN_WITHDRAW:
						await promptAndPatch('철회 사유를 입력하세요:', '/order-items/return/withdraw', orderItemId, 'reason');
						break;
					case OrderItemStatus.EXCHANGE_WITHDRAW:
						await promptAndPatch('철회 사유를 입력하세요:', '/order-items/exchange/withdraw', orderItemId, 'reason');
						break;
				}

				setRefreshKey(Date.now().toString());
				setShowDetailModal(false);
			} catch (err) {
				if (err instanceof AxiosError) {
					console.error(err.stack);
					toast.error(err.response?.data?.message);
				}
			}
		},
		[refundAmount, selectedDetailItem],
	);

	const processOrderAction = (action: OrderItemStatus, selectedDetailItem: any) => {
		return () => {
			setPendingAction(action);

			if (action === OrderItemStatus.CANCELED) {
				if (isYesterday(new Date(selectedDetailItem.createdAt))) {
					return toast.error('해외 매입 건에 대한 환불은 주문 완료 후 2일 후부터 가능합니다.');
				}

				setShowRefundAmountModal(true);
				return;
			}

			void handleAdminAction(action, selectedDetailItem.orderItemId, selectedDetailItem.order.user.userId);
		};
	};

	const openUpdateShipmentModal = () => {
		setShowUpdateShipmentModal(true);
	};

	const openTrackingUpdateModal = () => {
		setTrackingNumberForUpdate(selectedDetailItem?.trackingNumber || '');
		setShippingCompanyForUpdate(selectedDetailItem?.shippingCompany || ShippingCompany.JP_POST);
		setShippingCompanyTypeForUpdate(selectedDetailItem?.shippingCompanyType || ShippingCompanyType.TRACXLOGIS);
		setShowTrackingUpdateModal(true);
	};

		const renderAdminActionButtons = useCallback(
		(selectedDetailItem: any) => {
			const actions = getAvailableAdminActions(selectedDetailItem.status);
			const showTrackingUpdate = selectedDetailItem.status === 'PREPARING' || selectedDetailItem.status === 'SHIPPED';
			
			if (actions.length === 0 && !showTrackingUpdate) {
				return null;
			}

			return (
				<div className="flex flex-wrap items-center gap-2 mt-4">
					{actions.map((action) => (
						<button
							key={action}
							className={`px-3 py-1 rounded text-white ${action.includes('WITHDRAW') ? 'bg-red-500' : action.includes('REDELIVERY') ? 'bg-green-500' : 'bg-blue-500'}`}
							onClick={processOrderAction(action, selectedDetailItem)}
						>
							{OrderItemStatuses.find((item) => item.code === action)?.label}
						</button>
					))}
					{showTrackingUpdate && (
						<Button onButtonClicked={openTrackingUpdateModal}>송장 수정</Button>
					)}
					<Button onButtonClicked={() => openUpdateShipmentModal()}>배송 정보 수정</Button>
				</div>
			);
		},
		[getAvailableAdminActions, openTrackingUpdateModal, openUpdateShipmentModal, processOrderAction],
	);

	const submitTrackingUpdate = async () => {
		if (!selectedDetailItem) return;
		try {
			await authClient.patch(`/order-items/delivery/tracking`, {
				orderItemId: selectedDetailItem.orderItemId,
				trackingNumber: trackingNumberForUpdate,
				shippingCompany: shippingCompanyForUpdate,
				shippingCompanyType: shippingCompanyTypeForUpdate,
			});
			toast.success('송장 정보가 수정되었습니다.');
			setShowTrackingUpdateModal(false);
			setRefreshKey(Date.now().toString());
			// 모달을 닫지 않고 데이터만 갱신
			if (selectedDetailItem) {
				setSelectedDetailItem({
					...selectedDetailItem,
					trackingNumber: trackingNumberForUpdate,
					shippingCompany: shippingCompanyForUpdate,
					shippingCompanyType: shippingCompanyTypeForUpdate,
				});
			}
		} catch (err) {
			console.error('[OrderListPage] Failed to update tracking:', err);
			if (err instanceof AxiosError) {
				toast.error(err.response?.data?.message || '송장 수정 실패');
			} else {
				toast.error('송장 수정 실패');
			}
		}
	};

	const updateShipmentInfo = async () => {
		try {
			await authClient.put(`/order-items/${selectedDetailItem.orderItemId}/shipment-info`, {
				recipientName: selectedDetailItem.recipientName,
				recipientHuriName: selectedDetailItem.recipientHuriName,
				recipientPhone: selectedDetailItem.recipientPhone,
				shippingAddressZipCode: selectedDetailItem.shippingAddressZipCode,
				shippingAddress: selectedDetailItem.shippingAddress,
				shippingAddressDetail: selectedDetailItem.shippingAddressDetail,
			});
			toast.info('배송 정보가 수정되었습니다.');
			setRefreshKey(Date.now().toString());
			setShowUpdateShipmentModal(false);
		} catch (err) {
			console.error('[DeliveryManagementPage] Failed to update shipment info:', err);
			toast.error('배송 정보 수정 실패');
		}
	};

	const completeAccountTransfer = async () => {
		try {
			const response = await authClient.patch(`/orders/${selectedDetailItem.order.orderId}/complete-payment`);
			if (response.status === HttpStatusCode.Ok) {
				toast.info('결제 완료 상태로 변경되었습니다.');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response?.data?.message);
			}
		} finally {
			setShowAccountTransferCompleteModal(false);
			setRefreshKey(_.uniqueId());
			setSelectedDetailItem(null);
		}
	};

	const expireAccountTransfer = async () => {
		try {
			const response = await authClient.patch(`/orders/${selectedDetailItem.order.orderId}/expire-account-transfer`);
			if (response.status === HttpStatusCode.Ok) {
				toast.info('기간 만료(계좌 이체) 상태로 변경되었습니다.');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response?.data?.message);
			}
		} finally {
			setShowAccountTransferExpireModal(false);
			setRefreshKey(_.uniqueId());
			setSelectedDetailItem(null);
		}
	};

	const handleSyncTrackingNumbers = async () => {
		if (!syncTrackingData.mbrNumber || !selectedSyncSeller || !syncTrackingData.orderDate) {
			toast.error('모든 필드를 입력해주세요.');
			return;
		}

		setIsSyncing(true);
		try {
			const response = await authClient.post('/shipping/tracxlogis/orders/sync-tracking-numbers', {
				mbrNumber: syncTrackingData.mbrNumber,
				sellerId: selectedSyncSeller.sellerId,
				orderDate: syncTrackingData.orderDate,
			});

			// 응답 구조: { success: true, data: { success: 0, failed: 0, errors: [...] } }
			const result = response.data?.data || response.data;
			const successCount = typeof result.success === 'boolean' ? (result.success ? 1 : 0) : (result.success || 0);
			const failedCount = typeof result.failed === 'boolean' ? (result.failed ? 1 : 0) : (result.failed || 0);
			
			// 에러가 있으면 먼저 표시하고 실패로 처리
			if (result.errors && result.errors.length > 0) {
				result.errors.forEach((error: string) => {
					toast.error(error);
				});
				// 에러가 있으면 성공 메시지를 표시하지 않음
				return;
			}

			// 성공한 경우에만 성공 메시지 표시
			if (successCount > 0) {
				toast.success(`운송장 번호 동기화 완료: 성공 ${successCount}개, 실패 ${failedCount}개`);
				setShowSyncTrackingModal(false);
				setSyncTrackingData({ mbrNumber: '', orderDate: '' });
				setSelectedSyncSeller(null);
				setRefreshKey(Date.now().toString());
			} else {
				const totalFound = result.totalFound || 0;
				toast.warning(`운송장 번호를 찾을 수 없습니다. (찾은 주문: ${totalFound}개)`);
			}
		} catch (error) {
			console.error('Failed to sync tracking numbers:', error);
			if (error instanceof AxiosError) {
				toast.error(error.response?.data?.message || '운송장 번호 동기화 실패');
			} else {
				toast.error('운송장 번호 동기화 실패');
			}
		} finally {
			setIsSyncing(false);
		}
	};

	return (
		<Card>
			<div className="p-4">
				<PageTitle>전체 주문 목록</PageTitle>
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
							setAdditionalParams((prev) => ({
								...prev,
								sellerId: null,
							}));
						}
						setRefreshKey(Date.now().toString());
					}}
				/>

				<GeneralTaskList
					additionalParams={additionalParams}
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl={downloadUrl}
					excelFileName="admin-orders.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					isStickyFirstCol={true}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
				>
					<Button
						onButtonClicked={() => setShowSyncTrackingModal(true)}
						className="bg-green-600 hover:bg-green-700 text-white"
					>
						운송장 번호 동기화
					</Button>
				</GeneralTaskList>
			</div>

			{showDetailModal && selectedDetailItem && (
				<Modal
					title="주문 상세 내역"
					onClose={() => setShowDetailModal(false)}
				>
					<div className="p-4 space-y-4">
						<p>상세주문번호: {selectedDetailItem.orderItemId}</p>
						<p>주문번호: {selectedDetailItem.order?.orderId}</p>
						<p>
							판매자: {selectedDetailItem.seller?.name} (ID: {selectedDetailItem.seller?.sellerId})
						</p>
						<p>
							구매자: {selectedDetailItem.order?.user?.name} (ID: {selectedDetailItem.order?.user?.userId})
						</p>
						<p>상태: {selectedDetailItem.status}</p>
						<p>상품명: {selectedDetailItem.product?.name}</p>
						<p>운송장: {selectedDetailItem.trackingNumber || '-'}</p>
						<p>택배사: {selectedDetailItem.shippingCompany || '-'}</p>

						<hr />
						<h3 className="font-semibold">변경 이력</h3>
						{actions.length > 0 ? (
							<table className="w-full text-sm border">
								<thead>
									<tr className="bg-gray-100">
										<th className="border px-2 py-1">유형</th>
										<th className="border px-2 py-1">상태</th>
										<th className="border px-2 py-1">사유</th>
										<th className="border px-2 py-1">생성일</th>
									</tr>
								</thead>
								<tbody>
									{actions.map((action, idx) => (
										<tr key={idx}>
											<td className="border px-2 py-1 text-center">{action.actionType}</td>
											<td className="border px-2 py-1 text-center">{getOrderActionStatusLabel(action.status)}</td>
											<td className="border px-2 py-1">{getOrderActionReasonLabel(action)}</td>
											<td className="border px-2 py-1 text-center">{formatDateTime(action.createdAt)}</td>
										</tr>
									))}
								</tbody>
							</table>
						) : (
							<p>이력 없음</p>
						)}
						<hr />
						{renderAdminActionButtons(selectedDetailItem)}
					</div>
				</Modal>
			)}
			{showHistoryModal && (
				<Modal
					title="배송 내역 조회"
					onClose={() => setShowHistoryModal(false)}
				>
					<div className="p-4 space-y-2 max-h-[400px] overflow-y-auto text-sm text-gray-700">
						{shippingHistories.length === 0 ? (
							<div>배송 내역이 없습니다.</div>
						) : (
							shippingHistories.map((history, index) => (
								<div
									key={index}
									className="p-2 border rounded bg-gray-50"
								>
									<div>
										<strong>배송 상태:</strong> {history.statusDesc} ({history.statusCode})
									</div>
									<div>
										<strong>배송 일자:</strong> {new Date(history.statusDate).toLocaleString()}
									</div>
									<div>
										<strong>택배사:</strong> {history.deliveryCompanyName} ({history.deliveryCompanyCode})
									</div>
									<div>
										<strong>운송장 번호:</strong> {history.trackingNumber}
									</div>
									<div>
										<strong>참조 주문번호:</strong> {history.refOrderNo}
									</div>
								</div>
							))
						)}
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
			{showUpdateShipmentModal && selectedDetailItem && (
				<Modal
					title="배송 정보 수정"
					onClose={() => setShowUpdateShipmentModal(false)}
				>
					<div className="p-4 space-y-4">
						<Input
							label="수취인 이름(한자)"
							value={selectedDetailItem.recipientName || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, recipientName: value }))}
						/>
						<Input
							label="수취인 이름(후리가나)"
							value={selectedDetailItem.recipientHuriName || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, recipientHuriName: value }))}
						/>
						<Input
							label="수취인 연락처"
							value={selectedDetailItem.recipientPhone || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, recipientPhone: value }))}
						/>
						<Input
							label="수취인 우편번호"
							value={selectedDetailItem.shippingAddressZipCode || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, shippingAddressZipCode: value }))}
						/>
						<Input
							label="수취인 주소"
							value={selectedDetailItem.shippingAddress || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, shippingAddress: value }))}
						/>
						<Input
							label="수취인 상세주소"
							value={selectedDetailItem.shippingAddressDetail || ''}
							onChange={(value) => setSelectedDetailItem((prev) => ({ ...prev, shippingAddressDetail: value }))}
						/>
						<div className="flex flex-wrap gap-2">
							<Button onButtonClicked={() => updateShipmentInfo()}>수정</Button>
						</div>
					</div>
				</Modal>
			)}

			{showRefundAmountModal && (
				<Modal
					title={'취소 금액 입력'}
					onClose={() => setShowRefundAmountModal(false)}
				>
					<div className="p-4 space-y-4">
						<Input
							label="취소 금액"
							value={refundAmount ?? ''}
							onChange={(value) => setRefundAmount(value)}
						/>
						<Button
							onButtonClicked={() => {
								if (!pendingAction) return;
								if (!refundAmount || isNaN(Number(refundAmount)) || Number(refundAmount) <= 0) {
									return toast.error('유효한 취소 금액을 입력하세요.');
								}
								void handleAdminAction(pendingAction, selectedDetailItem.orderItemId, selectedDetailItem.order.user.userId);
								setShowRefundAmountModal(false);
								setRefundAmount(null);
								setPendingAction(null);
							}}
						>
							취소 완료
						</Button>
					</div>
				</Modal>
			)}

			{showAccountTransferCompleteModal && (
				<ConfirmModal
					phrase={`${selectedDetailItem?.order?.orderId}번 전체 주문에 대한 입금 확인`}
					onClose={() => setShowAccountTransferCompleteModal(false)}
					onConfirm={completeAccountTransfer}
				></ConfirmModal>
			)}

			{showAccountTransferExpireModal && (
				<ConfirmModal
					phrase={`${selectedDetailItem?.order?.orderId}번 전체 주문에 대한 계좌이체 만료 확인`}
					onClose={() => setShowAccountTransferExpireModal(false)}
					onConfirm={expireAccountTransfer}
				></ConfirmModal>
			)}

			{showSyncTrackingModal && (
				<Modal
					title="운송장 번호 동기화"
					onClose={() => {
						setShowSyncTrackingModal(false);
						setSyncTrackingData({ mbrNumber: '', orderDate: '' });
						setSelectedSyncSeller(null);
					}}
				>
					<div className="p-4 space-y-4">
						<Input
							label="주문 참조 번호 (mbrNumber)"
							value={syncTrackingData.mbrNumber}
							onChange={(value) => setSyncTrackingData((prev) => ({ ...prev, mbrNumber: value }))}
							placeholder="예: ORD123456"
						/>
						<div>
							<label className="block mb-1 text-sm font-medium text-gray-700">판매자</label>
							<SellerSearchSelect
								selectedSeller={selectedSyncSeller}
								onSellerChange={(seller) => {
									if (seller) {
										const mapped = {
											...seller,
											value: seller.sellerId,
											name: seller.name,
										};
										setSelectedSyncSeller(mapped);
									} else {
										setSelectedSyncSeller(null);
									}
								}}
							/>
						</div>
						<Input
							label="조회 날짜"
							value={syncTrackingData.orderDate}
							onChange={(value) => setSyncTrackingData((prev) => ({ ...prev, orderDate: value }))}
							placeholder="YYYY-MM-DD 형식 (예: 2024-01-01)"
						/>
						<div className="flex gap-2 justify-end">
							<Button
								onButtonClicked={() => {
									setShowSyncTrackingModal(false);
									setSyncTrackingData({ mbrNumber: '', orderDate: '' });
									setSelectedSyncSeller(null);
								}}
								disabled={isSyncing}
							>
								취소
							</Button>
							<Button
								onButtonClicked={handleSyncTrackingNumbers}
								disabled={isSyncing}
								className="bg-green-600 hover:bg-green-700"
							>
								{isSyncing ? '동기화 중...' : '동기화'}
							</Button>
						</div>
					</div>
				</Modal>
			)}
			{showTrackingUpdateModal && selectedDetailItem && (
				<Modal
					title="송장 수정"
					onClose={() => setShowTrackingUpdateModal(false)}
				>
					<div className="p-4 space-y-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">택배사 유형</label>
							<select
								className="w-full border border-gray-300 rounded px-3 py-2"
								value={shippingCompanyTypeForUpdate}
								onChange={(e) => setShippingCompanyTypeForUpdate(e.target.value as ShippingCompanyType)}
							>
								{Object.values(ShippingCompanyType).map((type) => (
									<option key={type} value={type}>
										{type}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">택배사</label>
							<select
								className="w-full border border-gray-300 rounded px-3 py-2"
								value={shippingCompanyForUpdate}
								onChange={(e) => setShippingCompanyForUpdate(e.target.value as ShippingCompany)}
							>
								{Object.values(ShippingCompany).map((company) => (
									<option key={company} value={company}>
										{company}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">운송장 번호</label>
							<input
								type="text"
								className="w-full border border-gray-300 rounded px-3 py-2"
								value={trackingNumberForUpdate}
								onChange={(e) => setTrackingNumberForUpdate(e.target.value)}
								placeholder="운송장 번호 입력"
							/>
						</div>
						<div className="flex flex-wrap gap-2 justify-end">
							<Button
								onButtonClicked={() => setShowTrackingUpdateModal(false)}
							>
								취소
							</Button>
							<Button
								onButtonClicked={submitTrackingUpdate}
								className="bg-blue-600 hover:bg-blue-700"
							>
								수정
							</Button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default OrderListPage;
