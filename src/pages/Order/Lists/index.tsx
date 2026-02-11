import authClient from 'apis/auth';
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from 'common/labels';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import Modal from 'components/Modal';
import { formatDateTime } from 'components/Table/Simple/presets';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { columns } from './config';
import { OrderItemStatus, OrderItemStatuses } from '../../../common/enums';
import { toast } from 'react-toastify';
import { ShippingCompany, ShippingCompanyType } from 'common/constant';
import { useProductParams } from 'contexts/ProductParamContext';
import { SellerSearchSelect } from 'components/Search/seller-search';
import Input, { InputFormat } from '../../../components/Form/Input';
import Button from '../../../components/Form/Button';
import { normalizeDateString } from '../../../utils/date';
import { RedeliveryRequest } from '../../../share/dto/redelivery/redelivery.request';
import { AxiosError, HttpStatusCode } from 'axios';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';
import _ from 'lodash';
import SpinnerMedium from 'components/Spinner/Medium';
import { randomString } from 'utils/math';

import * as XLSX from 'xlsx';
import excelIcon from '../../../assets/logo/excel.png';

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

interface UpdateOrderItemInvoice {
	// 필수 식별 정보
	mbrRefNo: string;
	productType: string;
	productId: string;
	// 검증용 (선택)
	siteOrderDate?: string;
	// 필수 정보
	recipientName: string;
	recipientHuriName: string;
	address: string;
	zipcode: string;
	// 송장 정보 (필수)
	trackingNumber: string;
	courier: string;
}

const OrderListPage = () => {
	// CSS 애니메이션 추가
	React.useEffect(() => {
		const style = document.createElement('style');
		style.textContent = `
			@keyframes slideInRight {
				from {
					transform: translateX(100%);
				}
				to {
					transform: translateX(0);
				}
			}
		`;
		document.head.appendChild(style);
		return () => {
			document.head.removeChild(style);
		};
	}, []);

	const [searchParams] = useSearchParams();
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
	const [showKonbiniTransferCompleteModal, setShowKonbiniTransferCompleteModal] = useState(false);
	const [showKonbiniTransferExpireModal, setShowKonbiniTransferExpireModal] = useState(false);
	const [showShippingModal, setShowShippingModal] = useState(false);
	const [shippingTrackingNumber, setShippingTrackingNumber] = useState('');
	const [isPreparing, setIsPreparing] = useState(false);
	const [isCreatingTracxlogis, setIsCreatingTracxlogis] = useState(false);
	const currentFilterStatus = useMemo(() => {
		return searchParams.get('status') || '';
	}, [searchParams]);
	const navigate = useNavigate();

	const [showShipBatchUploadModal, setShowShipBatchUploadModal] = useState(false);
	const [selectedCourier, setSelectedCourier] = useState<string | null>(null);
	const [shipInfos, setShipInfos] = useState<UpdateOrderItemInvoice[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [excelRowCount, setExcelRowCount] = useState<number>(0);
	const [uploadResult, setUploadResult] = useState<{ success: number; failed: { row: number; reason: string }[] } | null>(null);
	const [batchShippingSeller, setBatchShippingSeller] = useState<any | null>(null);
	const [showTrackingUpdateModal, setShowTrackingUpdateModal] = useState(false);
	const [trackingNumberForUpdate, setTrackingNumberForUpdate] = useState('');
	const [shippingCompanyForUpdate, setShippingCompanyForUpdate] = useState<ShippingCompany>(ShippingCompany.JP_POST);
	const [shippingCompanyTypeForUpdate, setShippingCompanyTypeForUpdate] = useState<ShippingCompanyType>(ShippingCompanyType.TRACXLOGIS);
	const [showRecreateTrackingModal, setShowRecreateTrackingModal] = useState(false);
	const [recreateTrackingSeller, setRecreateTrackingSeller] = useState<any | null>(null);
	const [recreateTrackingOrderId, setRecreateTrackingOrderId] = useState('');
	const [isRecreating, setIsRecreating] = useState(false);
	const [showRedeliveryQuantityModal, setShowRedeliveryQuantityModal] = useState(false);
	const [redeliveryQuantity, setRedeliveryQuantity] = useState<number>(1);
	const [pendingRedeliveryOrderItemId, setPendingRedeliveryOrderItemId] = useState<number | null>(null);
	const [pendingRedeliveryUserId, setPendingRedeliveryUserId] = useState<string | null>(null);
	const [showDeliveryCompleteConfirmModal, setShowDeliveryCompleteConfirmModal] = useState(false);
	const [deliveryCompleteConfirmText, setDeliveryCompleteConfirmText] = useState('');
	const [pendingDeliveryCompleteOrderItemId, setPendingDeliveryCompleteOrderItemId] = useState<number | null>(null);
	const [showOrderCancelRequestModal, setShowOrderCancelRequestModal] = useState(false);
	const [orderIdForCancelRequest, setOrderIdForCancelRequest] = useState<string>('');
	const [cancelRequestSeller, setCancelRequestSeller] = useState<{ sellerId: number; name: string } | null>(null);
	const [isSubmittingOrderCancelRequest, setIsSubmittingOrderCancelRequest] = useState(false);
	const [showOrderSellerShippingModal, setShowOrderSellerShippingModal] = useState(false);
	const [orderSellerShippingOrderId, setOrderSellerShippingOrderId] = useState('');
	const [orderSellerShippingSeller, setOrderSellerShippingSeller] = useState<{ sellerId: number; name: string } | null>(null);
	const [orderSellerShippingTrackingNumber, setOrderSellerShippingTrackingNumber] = useState('');
	const [orderSellerShippingCompanyType, setOrderSellerShippingCompanyType] = useState<ShippingCompanyType>(ShippingCompanyType.TRACXLOGIS);
	const [isSubmittingOrderSellerShipping, setIsSubmittingOrderSellerShipping] = useState(false);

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
		[OrderItemStatus.PAID]: [],
		[OrderItemStatus.PREPARING]: [OrderItemStatus.PAID],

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
		[OrderItemStatus.DELIVERY_FAILED]: [OrderItemStatus.DELIVERED],
		[OrderItemStatus.GET_SHIPPING_HISTORY]: [],
		[OrderItemStatus.REDELIVERY]: [],
		[OrderItemStatus.KONBINI_PREPARING]: [OrderItemStatus.KONBINI_COMPLETED, OrderItemStatus.KONBINI_EXPIRED],
		[OrderItemStatus.KONBINI_EXPIRED]: [OrderItemStatus.KONBINI_COMPLETED],
		[OrderItemStatus.KONBINI_COMPLETED]: [],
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

	const requestRedelivery = async (orderItemId: number, userId: string, quantity?: number) => {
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
			quantity: quantity ?? selectedDetailItem.quantity,
			shippingCompanyType: selectedDetailItem.shippingCompanyType as ShippingCompanyType,
		};

		const response = await authClient.post('/redelivery-items', request);
		if (response.status === 201) toast.success('재배송 처리되었습니다.');
		setRefreshKey(Date.now().toString());
		setShowRedeliveryQuantityModal(false);
		setPendingRedeliveryOrderItemId(null);
		setPendingRedeliveryUserId(null);
	};

	const openRedeliveryQuantityModal = (orderItemId: number, userId: string) => {
		setPendingRedeliveryOrderItemId(orderItemId);
		setPendingRedeliveryUserId(userId);
		setRedeliveryQuantity(1);
		setShowRedeliveryQuantityModal(true);
	};

	const submitRedeliveryQuantity = async () => {
		if (!pendingRedeliveryOrderItemId || !pendingRedeliveryUserId) return;
		if (redeliveryQuantity <= 0) {
			toast.error('재배송 수량은 1개 이상이어야 합니다.');
			return;
		}
		if (selectedDetailItem && redeliveryQuantity > selectedDetailItem.quantity) {
			toast.error(`재배송 수량은 주문 수량(${selectedDetailItem.quantity}개)을 초과할 수 없습니다.`);
			return;
		}
		await requestRedelivery(pendingRedeliveryOrderItemId, pendingRedeliveryUserId, redeliveryQuantity);
	};

	const openDeliveryCompleteConfirmModal = (orderItemId: number) => {
		setPendingDeliveryCompleteOrderItemId(orderItemId);
		setDeliveryCompleteConfirmText('');
		setShowDeliveryCompleteConfirmModal(true);
	};

	const submitDeliveryComplete = async () => {
		if (!pendingDeliveryCompleteOrderItemId) return;
		if (!deliveryCompleteConfirmText.trim()) {
			toast.error('배송 완료 확인 텍스트를 입력해주세요.');
			return;
		}
		try {
			await authClient.patch('/order-items/mark-delivered', {
				orderItemIds: [pendingDeliveryCompleteOrderItemId],
			});
			toast.success('배송 완료 처리되었습니다.');
			setRefreshKey(Date.now().toString());
			setShowDeliveryCompleteConfirmModal(false);
			setPendingDeliveryCompleteOrderItemId(null);
			setDeliveryCompleteConfirmText('');
		} catch (err) {
			console.error('[OrderListPage] Failed to mark delivered:', err);
			if (err instanceof AxiosError) {
				toast.error(err.response?.data?.message || '배송 완료 처리 실패');
			} else {
				toast.error('배송 완료 처리 실패');
			}
		}
	};

	const submitOrderCancelRequest = async () => {
		const orderId = orderIdForCancelRequest.trim() ? Number(orderIdForCancelRequest) : NaN;
		if (!Number.isInteger(orderId) || orderId <= 0) {
			toast.error('유효한 주문 ID를 입력해주세요.');
			return;
		}
		setIsSubmittingOrderCancelRequest(true);
		try {
			const body: { orderId: number; sellerId?: number } = { orderId };
			if (cancelRequestSeller?.sellerId != null) body.sellerId = cancelRequestSeller.sellerId;
			const res = await authClient.patch<{ data?: { updatedCount?: number }; updatedCount?: number }>(
				'/order-items/cancel/request-order-seller',
				body,
			);
			const payload = res.data?.data ?? res.data;
			const updatedCount = (payload && typeof payload === 'object' && 'updatedCount' in payload ? payload.updatedCount : 0) ?? 0;
			if (updatedCount === 0) {
				toast.error('해당 주문·판매자 조건에 맞는 취소요청 대상 주문상품이 없습니다.');
				return;
			}
			toast.success(`해당 주문의 주문상품 ${updatedCount}건이 취소요청 상태로 변경되었습니다.`);
			setShowOrderCancelRequestModal(false);
			setOrderIdForCancelRequest('');
			setCancelRequestSeller(null);
			setRefreshKey(Date.now().toString());
			navigate('/order/cancel');
		} catch (err) {
			console.error('[OrderListPage] Failed to request cancel by order:', err);
			if (err instanceof AxiosError) {
				toast.error(err.response?.data?.message || '취소요청 처리 실패');
			} else {
				toast.error('취소요청 처리 실패');
			}
		} finally {
			setIsSubmittingOrderCancelRequest(false);
		}
	};

	const handleAdminAction = useCallback(
		async (action: OrderItemStatus, orderItemId: number, userId: string) => {
			try {
				switch (action) {
					case OrderItemStatus.REDELIVERY:
						openRedeliveryQuantityModal(orderItemId, userId);
						break;

					case OrderItemStatus.CANCEL_REQUESTED:
						await patchAndAlert('/order-items/cancel/request', { orderItemId }, '취소 요청 상태로 변경되었습니다.');
						navigate('/order/cancel');
						break;

					case OrderItemStatus.CANCELED_PENDING:
						//await patchAndAlert('/order-items/cancel/refund-approve', { orderItemId: orderItemId }, '취소 승인 요청이 처리되었습니다.');
						navigate('/order/cancel');
						break;

					case OrderItemStatus.CANCELED:
						//	await patchAndAlert(
						//		'/order-items/cancel/refund-complete',
						//		{ orderItemId, refundAmount: Number(refundAmount) },
						//		'취소 완료되었습니다.',
						//	);
						navigate('/order/cancel');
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

					case OrderItemStatus.KONBINI_COMPLETED:
						setShowKonbiniTransferCompleteModal(true);
						break;

					case OrderItemStatus.KONBINI_EXPIRED:
						setShowKonbiniTransferExpireModal(true);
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
								shippingCompanyType: shippingCompanyType,
								shippingCompany: shippingCompany,
							},
							'재배송 입력이 완료되었습니다.',
						);
						break;
					}

					case OrderItemStatus.GET_SHIPPING_HISTORY: {
						await retrieveShippingHistory(orderItemId);
						break;
					}

					case OrderItemStatus.DELIVERED: {
						// DELIVERY_FAILED 상태에서 배송 완료로 변경
						openDeliveryCompleteConfirmModal(orderItemId);
						break;
					}

					case OrderItemStatus.CANCEL_CHANGE_REASON:
						//await promptAndPatch(
						//	'변경할 사유 코드를 입력하세요 (예: CHANGE_OF_MIND):',
						//	'/order-items/cancel/change-reason',
						//	orderItemId,
						//	'reason',
						//);
						navigate('/order/cancel');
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

					case OrderItemStatus.PAID:
						await patchAndAlert('/order-items/rollback-to-paid', { orderItemIds: [orderItemId] }, '결제 완료 상태로 되돌렸습니다.');

					case OrderItemStatus.CANCEL_WITHDRAW:
						//await promptAndPatch('철회 사유를 입력하세요:', '/order-items/cancel/withdraw', orderItemId, 'reason');
						navigate('/order/cancel');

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

	// PAID 상태: 상품준비중 처리 (개별 아이템용)
	const handlePrepare = useCallback(
		async (orderItemId: number) => {
			if (!window.confirm('이 주문을 상품 준비 중으로 처리하시겠습니까?')) return;
			if (isPreparing) return;
			setIsPreparing(true);

			try {
				await authClient.patch('/order-items/prepare', { orderItemIds: [orderItemId] });
				toast.success('상품 준비 중으로 처리되었습니다.');
				setShowDetailModal(false);
				setRefreshKey(randomString());
			} catch (error: any) {
				toast.error(error?.response?.data?.message || '상품 준비 중 처리 실패');
			} finally {
				setIsPreparing(false);
			}
		},
		[isPreparing],
	);

	// PREPARING 상태: Tracxlogis 주문 생성 (개별 아이템용)
	const createTracxlogisOrder = useCallback(
		async (orderItem: any) => {
			if (isCreatingTracxlogis) return;
			setIsCreatingTracxlogis(true);

			try {
				const orderId = orderItem.order?.orderId;
				const sellerId = orderItem.seller?.sellerId;

				if (!orderId) {
					toast.error('주문 ID를 찾을 수 없습니다.');
					setIsCreatingTracxlogis(false);
					return;
				}

				if (!sellerId) {
					toast.error('판매자 ID를 찾을 수 없습니다.');
					setIsCreatingTracxlogis(false);
					return;
				}

				const response = await authClient.post(
					'/shipping/tracxlogis/orders',
					{
						orderIds: [orderId],
						sellerId: sellerId,
					},
					{ timeout: 60000 },
				);

				// PDF 다운로드 (base64 문자열을 디코딩)
				const data = response.data.data;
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

				toast.success('Tracxlogis 주문이 생성되었습니다.');
				setShowDetailModal(false);
				setRefreshKey(randomString());
			} catch (error: any) {
				toast.error(error?.response?.data?.message || 'Tracxlogis 주문 생성 실패');
			} finally {
				setIsCreatingTracxlogis(false);
			}
		},
		[isCreatingTracxlogis],
	);

	const processOrderAction = (action: OrderItemStatus, selectedDetailItem: any) => {
		return () => {
			setPendingAction(action);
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
			const isPaid = selectedDetailItem.status === OrderItemStatus.PAID;
			const isPreparingStatus = selectedDetailItem.status === OrderItemStatus.PREPARING;
			const hasAnyAction = actions.length > 0 || showTrackingUpdate || isPaid || isPreparingStatus;
			if (!hasAnyAction) {
				return null;
			}

			return (
				<div className="flex flex-wrap items-center gap-2 mt-4">
					{actions.length > 0 &&
						actions.map((action) => (
							<button
								key={action}
								className={`px-3 py-1 rounded text-white ${action.includes('WITHDRAW') ? 'bg-rose-400' : action.includes('REDELIVERY') ? 'bg-green-500' : 'bg-blue-500'}`}
								onClick={processOrderAction(action, selectedDetailItem)}
							>
								{OrderItemStatuses.find((item) => item.code === action)?.label}
							</button>
						))}
					{showTrackingUpdate && <Button onButtonClicked={openTrackingUpdateModal}>송장 수정</Button>}
					{isPaid && (
						<>
							<Button
								classNames="!bg-blue-500 !hover:bg-blue-400"
								onButtonClicked={() => handlePrepare(selectedDetailItem.orderItemId)}
								disabled={isPreparing}
							>
								{isPreparing ? <SpinnerMedium /> : '상품준비 중 처리'}
							</Button>
							<Button
								classNames="!bg-blue-500 !hover:bg-blue-400"
								onButtonClicked={() => {
									if (!window.confirm('이 주문아이템 1건만 배송 처리합니다. 진행할까요?')) return;
									setShippingTrackingNumber('');
									setShippingCompanyType(ShippingCompanyType.TRACXLOGIS);
									setShowShippingModal(true);
								}}
							>
								개별 배송 처리
							</Button>
						</>
					)}
					{isPreparingStatus && (
						<>
							<Button
								classNames="!bg-green-500 !hover:bg-green-400"
								onButtonClicked={() => createTracxlogisOrder(selectedDetailItem)}
								disabled={isCreatingTracxlogis}
							>
								{isCreatingTracxlogis ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
							</Button>
							<Button
								classNames="!bg-blue-500 !hover:bg-blue-400"
								onButtonClicked={() => {
									if (!window.confirm('이 주문아이템 1건만 배송 처리합니다. 진행할까요?')) return;
									setShippingTrackingNumber('');
									setShippingCompanyType(ShippingCompanyType.TRACXLOGIS);
									setShowShippingModal(true);
								}}
							>
								개별 배송 처리
							</Button>
						</>
					)}
					<Button onButtonClicked={() => openUpdateShipmentModal()}>배송 정보 수정</Button>
				</div>
			);
		},
		[
			getAvailableAdminActions,
			openTrackingUpdateModal,
			openUpdateShipmentModal,
			processOrderAction,
			handlePrepare,
			isPreparing,
			createTracxlogisOrder,
			isCreatingTracxlogis,
		],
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

	const completeKonbiniTransfer = async () => {
		try {
			const response = await authClient.patch(`/orders/${selectedDetailItem.order.orderId}/complete-konbini-transfer`, {
				itemStatuses: [OrderItemStatus.KONBINI_PREPARING, OrderItemStatus.KONBINI_EXPIRED],
			});
			if (response.status === HttpStatusCode.Ok) {
				toast.info('편의점 결제 완료되었습니다.');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response?.data?.message);
			}
		} finally {
			setShowKonbiniTransferCompleteModal(false);
			setRefreshKey(_.uniqueId());
			setSelectedDetailItem(null);
		}
	};

	const expireKonbiniTransfer = async () => {
		try {
			const response = await authClient.patch(`/orders/${selectedDetailItem.order.orderId}/expire-konbini-transfer`);
			if (response.status === HttpStatusCode.Ok) {
				toast.info('편의점 결제 만료 상태로 변경되었습니다.');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response?.data?.message);
			}
		} finally {
			setShowKonbiniTransferExpireModal(false);
			setRefreshKey(_.uniqueId());
			setSelectedDetailItem(null);
		}
	};

	const handleShippingProcess = async () => {
		if (!shippingTrackingNumber || !shippingCompanyType) {
			toast.error('운송장 번호와 택배사 유형을 입력하세요.');
			return;
		}

		if (!selectedDetailItem) return;

		try {
			await authClient.patch(`/order-items/${selectedDetailItem.orderItemId}/shipping`, {
				trackingNumber: shippingTrackingNumber,
				shippingCompanyType: shippingCompanyType,
			});
			toast.success('배송 처리가 완료되었습니다.');
			setShowShippingModal(false);
			setShippingTrackingNumber('');
			setRefreshKey(Date.now().toString());
			setShowDetailModal(false);
		} catch (err) {
			if (err instanceof AxiosError) {
				console.error(err.stack);
				toast.error(err.response?.data?.message || '배송 처리에 실패했습니다.');
			}
		}
	};

	const handleOrderSellerShippingProcess = useCallback(async () => {
		const orderId = Number(orderSellerShippingOrderId);
		const sellerId = orderSellerShippingSeller?.sellerId;
		if (!orderId || Number.isNaN(orderId)) {
			toast.error('주문 ID를 입력하세요.');
			return;
		}
		if (!sellerId) {
			toast.error('판매자를 검색하여 선택하세요.');
			return;
		}
		if (!orderSellerShippingTrackingNumber?.trim()) {
			toast.error('운송장 번호를 입력하세요.');
			return;
		}
		setIsSubmittingOrderSellerShipping(true);
		try {
			await authClient.patch('/order-items/shipping-by-order-seller', {
				orderId,
				sellerId,
				trackingNumber: orderSellerShippingTrackingNumber.trim(),
				shippingCompanyType: orderSellerShippingCompanyType,
			});
			toast.success('주문×셀러 배송 처리가 완료되었습니다.');
			setShowOrderSellerShippingModal(false);
			setOrderSellerShippingOrderId('');
			setOrderSellerShippingSeller(null);
			setOrderSellerShippingTrackingNumber('');
			setRefreshKey(Date.now().toString());
		} catch (err) {
			if (err instanceof AxiosError) {
				toast.error(err.response?.data?.message || '주문×셀러 배송 처리에 실패했습니다.');
			}
		} finally {
			setIsSubmittingOrderSellerShipping(false);
		}
	}, [orderSellerShippingOrderId, orderSellerShippingSeller, orderSellerShippingTrackingNumber, orderSellerShippingCompanyType]);

	const handleBatchShipping = useCallback(() => {
		setShowShipBatchUploadModal(true);
	}, []);

	const downloadXlsx = useCallback(async (url: string, params: any, fileName = 'download.xlsx') => {
		try {
			const ret = await authClient.get(url, { params, responseType: 'blob' });
			const blob = new Blob([ret.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
			const downloadUrl = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.URL.revokeObjectURL(downloadUrl);
			console.log('[OrderListPage] Excel downloaded:', fileName);
		} catch (error) {
			console.error('[OrderListPage] downloadXlsx error:', error);
			alert('엑셀 다운로드 실패');
		}
	}, []);

	const handleShipBatchDownload = useCallback(async () => {
		if (!selectedCourier) {
			toast.info('택배사를 선택해주세요.');
			return;
		}
		if (selectedCourier.toLocaleLowerCase() === 'shipnergy') {
			toast.info('아직 준비되지 않은 서비스 입니다.');
			return;
		}
		await downloadXlsx(`/shipping/batch/${selectedCourier}/excel/template`, {}, `${selectedCourier}_송장일괄등록샘플.xlsx`);
	}, [downloadXlsx, selectedCourier]);

	const processExcelFile = async (file: File) => {
		if (selectedCourier === ShippingCompanyType.TRACXLOGIS) {
			const reader = new FileReader();
			reader.onload = async (e) => {
				const data = new Uint8Array(e.target?.result as ArrayBuffer);
				const workbook = XLSX.read(data, { type: 'array' });
				const sheetName = workbook.SheetNames[0];
				const sheet = workbook.Sheets[sheetName];
				const jsonData = XLSX.utils.sheet_to_json(sheet, { header: 1 }) as string[][];

				// Extract header and rows
				const [header, ...rows] = jsonData;

				// 빈 행 필터링 및 유효한 데이터만 추출
				const validRows = rows.filter((row) => {
					// 행이 존재하고, 주문번호(mbrRefNo)가 있는 행만 유효한 데이터로 간주
					if (!row || !Array.isArray(row)) return false;
					// 헤더에서 '주문번호'의 인덱스 찾기
					const mbrRefNoIndex = header.findIndex((h) => h?.toString().trim() === '주문번호');
					if (mbrRefNoIndex === -1) return false;
					const mbrRefNo = row[mbrRefNoIndex];
					return mbrRefNo !== null && mbrRefNo !== undefined && String(mbrRefNo).trim() !== '';
				});

				// Map rows to UpdateOrderItemInvoice objects using header-based mapping
				const shipInfos: UpdateOrderItemInvoice[] = validRows
					.map((row) => {
						const rowObj = header.reduce(
							(acc, key, index) => {
								const value = row[index];
								acc[key?.toString().trim()] = value !== null && value !== undefined ? String(value).trim() : '';
								return acc;
							},
							{} as Record<string, string>,
						);

						return {
							// 필수 식별 정보
							mbrRefNo: rowObj['주문번호'] || '',
							productType: rowObj['상품유형'] || '',
							productId: rowObj['상품번호'] || '',
							// 검증용 (선택)
							siteOrderDate: normalizeDateString(rowObj['사이트 주문일'] as string) || rowObj['사이트 주문일'] || undefined,
							// 필수 정보
							recipientName: rowObj['수취인(가타카나)'] || rowObj['수취인'] || '',
							recipientHuriName: rowObj['수취인(후리가나)'] || '',
							address: rowObj['수취인 주소'] || '',
							zipcode: rowObj['우편번호'] || '',
							// 송장 정보 (필수)
							trackingNumber: rowObj['배송사 송장번호'] || '',
							courier: rowObj['배송사'] || '',
						};
					})
					.filter((info) => {
						// 필수 필드가 모두 있는 데이터만 포함
						return info.mbrRefNo && info.productId && info.productType;
					});

				// Update row count state
				setExcelRowCount(shipInfos.length);

				setShipInfos(shipInfos);

				console.log('shipInfos: ', shipInfos);
			};
			reader.readAsArrayBuffer(file);
		}
	};

	const enrollShipInBatch = useCallback(async () => {
		try {
			if (shipInfos.length === 0) {
				toast.error('등록할 송장 정보가 없습니다. Excel 파일에 주문번호, 상품번호, 상품유형이 모두 입력된 데이터가 필요합니다.');
				return;
			}

			if (!batchShippingSeller?.sellerId) {
				toast.error('판매자를 선택해주세요.');
				return;
			}

			setIsLoading(true);
			const response = await authClient.patch('/shipping/batch', shipInfos, {
				headers: { 'Content-Type': 'application/json' },
				params: {
					companyType: selectedCourier,
					sellerId: batchShippingSeller.sellerId,
				},
			});

			if (response.status === 200) {
				const data = response.data.data;
				let successCount = 0;
				let failCount = 0;
				for (const d of data) {
					if (!d.success) {
						failCount++;
						toast.warning(d.error);
					} else {
						successCount++;
					}
				}
				if (successCount > 0) {
					toast.success(`송장 일괄 등록이 완료되었습니다. (성공: ${successCount}건${failCount > 0 ? `, 실패: ${failCount}건` : ''})`);
					// 목록 자동 새로고침
					setRefreshKey(randomString());
					// 모달 닫기
					setShowShipBatchUploadModal(false);
					// 업로드한 데이터 초기화
					setShipInfos([]);
					setBatchShippingSeller(null);
					setSelectedCourier(null);
				}
			} else {
				toast.error('송장 일괄 등록에 실패했습니다.');
			}
		} catch (error) {
			console.error('Error enrolling products:', error);
			toast.error(error?.response?.data?.message);
		} finally {
			setIsLoading(false);
		}
	}, [shipInfos, selectedCourier, batchShippingSeller]);

	const handleRecreateTracking = async () => {
		if (!recreateTrackingSeller || !recreateTrackingOrderId) {
			toast.error('판매자와 주문번호를 모두 입력해주세요.');
			return;
		}

		if (!recreateTrackingOrderId.trim()) {
			toast.error('유효한 주문 참조 번호를 입력해주세요.');
			return;
		}

		setIsRecreating(true);
		try {
			const response = await authClient.post('/shipping/tracxlogis/reissue-tracking', {
				sellerId: recreateTrackingSeller.sellerId,
				mbrRefNo: recreateTrackingOrderId.trim(),
			});

			// 응답 구조: response.data.data.pdf
			const pdfBase64 = response.data?.data?.pdf || response.data?.pdf;

			if (pdfBase64) {
				// PDF 다운로드 - seller 페이지와 동일한 방식 사용
				const byteCharacters = atob(pdfBase64.replace(/\s/g, ''));
				const byteNumbers = new Array(byteCharacters.length);
				for (let i = 0; i < byteCharacters.length; i++) {
					byteNumbers[i] = byteCharacters.charCodeAt(i);
				}
				const byteArray = new Uint8Array(byteNumbers);

				const pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
				const downloadUrl = URL.createObjectURL(pdfBlob);
				const link = document.createElement('a');
				link.href = downloadUrl;
				link.download = `송장재생성_${recreateTrackingOrderId}_${Date.now()}.pdf`;
				document.body.appendChild(link);
				link.click();
				link.remove();
				URL.revokeObjectURL(downloadUrl);

				toast.success('송장이 재생성되었습니다.');

				// 모달 닫기 전에 데이터 갱신을 위해 refreshKey 업데이트
				setRefreshKey(Date.now().toString());

				// 모달 닫기 및 상태 초기화
				setShowRecreateTrackingModal(false);
				setRecreateTrackingSeller(null);
				setRecreateTrackingOrderId('');
			} else {
				toast.error('송장 재생성에 실패했습니다. PDF 데이터를 찾을 수 없습니다.');
			}
		} catch (error) {
			console.error('Failed to reissue tracking:', error);
			if (error instanceof AxiosError) {
				toast.error(error.response?.data?.message || '송장 재생성 실패');
			} else {
				toast.error('송장 재생성 실패');
			}
		} finally {
			setIsRecreating(false);
		}
	};

	return (
		<Card>
			<div
				className={`p-4 transition-all duration-300 ease-in-out ${showOrderSellerShippingModal || showOrderCancelRequestModal ? 'mr-[480px]' : ''}`}
			>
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
						onButtonClicked={() => setShowRecreateTrackingModal(true)}
						className="bg-blue-600 hover:bg-blue-700 text-white"
					>
						송장 재생성
					</Button>
					<Button
						className="inline-flex items-center justify-center gap-x-1.5 rounded-md text-sm font-semibold text-white bg-pink-500 hover:bg-pink-600 px-2 py-2 whitespace-nowrap"
						onButtonClicked={() => setShowShipBatchUploadModal(true)}
					>
						송장 일괄 등록
					</Button>
					<Button
						className="inline-flex items-center justify-center gap-x-1.5 rounded-md text-sm font-semibold text-white bg-green-600 hover:bg-green-700 px-2 py-2 whitespace-nowrap"
						onButtonClicked={() => {
							setShowOrderCancelRequestModal(false);
							if (showOrderSellerShippingModal) {
								setShowOrderSellerShippingModal(false);
							} else {
								setOrderSellerShippingOrderId('');
								setOrderSellerShippingSeller(null);
								setOrderSellerShippingTrackingNumber('');
								setOrderSellerShippingCompanyType(ShippingCompanyType.TRACXLOGIS);
								setShowOrderSellerShippingModal(true);
							}
						}}
					>
						주문×셀러 배송 처리
					</Button>
					<Button
						className="inline-flex items-center justify-center gap-x-1.5 rounded-md text-sm font-semibold text-white bg-rose-500 hover:bg-rose-600 px-2 py-2 whitespace-nowrap"
						onButtonClicked={() => {
							setShowOrderSellerShippingModal(false);
							setOrderIdForCancelRequest('');
							setCancelRequestSeller(null);
							setShowOrderCancelRequestModal(true);
						}}
					>
						주문×셀러 취소요청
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
			{showOrderCancelRequestModal && (
				<>
					<div
						className="fixed right-0 top-0 h-full w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col border-l-2 border-rose-400 transition-transform duration-300 ease-in-out"
						style={{
							animation: 'slideInRight 0.3s ease-in-out',
						}}
					>
						<div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gradient-to-r from-rose-50 to-rose-100">
							<h2 className="text-lg font-semibold text-rose-400">주문×셀러 취소요청</h2>
							<button
								onClick={() => !isSubmittingOrderCancelRequest && setShowOrderCancelRequestModal(false)}
								className="text-gray-500 hover:text-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300 rounded-full p-1 transition-colors duration-200"
							>
								<svg
									className="w-6 h-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						<div className="flex-1 overflow-y-auto p-6 space-y-6">
							<div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
								<p className="text-sm text-blue-800">
									취소요청할 <strong>주문 ID</strong>를 입력하고, <strong>판매자</strong>를 선택하세요.{' '}
									<strong>판매자를 선택하지 않으면 해당 주문의 모든 주문상품이 대상</strong>이며, 선택하면 해당 주문 내 그 판매자
									품목만 대상입니다. <strong>대상 주문상품이 모두</strong> <strong>결제완료(PAID) 또는 배송대기(PREPARING)</strong>
									일 때만 취소요청 상태로 변경됩니다.
								</p>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">주문 ID</label>
								<Input
									format={InputFormat.NUMBER}
									value={orderIdForCancelRequest}
									onChange={(value) => setOrderIdForCancelRequest(value)}
									placeholder="예: 1001"
								/>
							</div>

							<div>
								<SellerSearchSelect
									upperLabel="판매자 (주문×셀러 단위 선택)"
									selectedSeller={cancelRequestSeller}
									onSellerChange={(seller) => setCancelRequestSeller(seller ?? null)}
								/>
								<p className="mt-1 text-xs text-gray-500">선택하지 않으면 해당 주문 전체가 취소요청 대상입니다.</p>
							</div>
						</div>

						<div className="border-t border-gray-200 p-4 bg-gray-50">
							<div className="flex justify-end gap-3">
								<Button
									onButtonClicked={() => setShowOrderCancelRequestModal(false)}
									disabled={isSubmittingOrderCancelRequest}
									classNames="!bg-gray-500 !hover:bg-gray-600"
								>
									닫기
								</Button>
								<Button
									onButtonClicked={submitOrderCancelRequest}
									disabled={isSubmittingOrderCancelRequest || !orderIdForCancelRequest.trim()}
									classNames="!bg-rose-400 !hover:bg-rose-500"
								>
									{isSubmittingOrderCancelRequest ? <SpinnerMedium /> : '취소요청'}
								</Button>
							</div>
						</div>
					</div>
				</>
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

			{showKonbiniTransferCompleteModal && (
				<ConfirmModal
					phrase={`${selectedDetailItem?.order?.orderId}번 전체 주문에 대한 편의점 결제 확인`}
					onClose={() => setShowKonbiniTransferCompleteModal(false)}
					onConfirm={completeKonbiniTransfer}
				></ConfirmModal>
			)}

			{showKonbiniTransferExpireModal && (
				<ConfirmModal
					phrase={`${selectedDetailItem?.order?.orderId}번 전체 주문에 대한 편의점 결제 만료 확인`}
					onClose={() => setShowKonbiniTransferExpireModal(false)}
					onConfirm={expireKonbiniTransfer}
				></ConfirmModal>
			)}

			{showShippingModal && selectedDetailItem && (
				<Modal
					title="개별 배송 처리"
					onClose={() => setShowShippingModal(false)}
				>
					<div className="p-4 space-y-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">택배사 유형</label>
							<select
								className="w-full border border-gray-300 rounded px-3 py-2"
								value={shippingCompanyType}
								onChange={(e) => setShippingCompanyType(e.target.value as ShippingCompanyType)}
							>
								{Object.values(ShippingCompanyType).map((type) => (
									<option
										key={type}
										value={type}
									>
										{type}
									</option>
								))}
							</select>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">운송장 번호</label>
							<Input
								value={shippingTrackingNumber}
								onChange={(value) => setShippingTrackingNumber(value)}
								placeholder="운송장 번호 입력"
							/>
						</div>
						<div className="flex justify-end gap-2">
							<Button onButtonClicked={() => setShowShippingModal(false)}>취소</Button>
							<Button onButtonClicked={handleShippingProcess}>확인</Button>
						</div>
					</div>
				</Modal>
			)}
			{showOrderSellerShippingModal && (
				<>
					{/* 사이드 패널 */}
					<div
						className="fixed right-0 top-0 h-full w-full sm:w-[480px] bg-white shadow-2xl z-50 flex flex-col border-l-2 border-rose-400 transition-transform duration-300 ease-in-out"
						style={{
							animation: 'slideInRight 0.3s ease-in-out',
						}}
					>
						{/* 헤더 */}
						<div className="flex justify-between items-center p-4 border-b border-gray-200 bg-gradient-to-r from-rose-50 to-rose-100">
							<h2 className="text-lg font-semibold text-rose-400">주문×셀러 배송 처리</h2>
							<button
								onClick={() => setShowOrderSellerShippingModal(false)}
								className="text-gray-500 hover:text-rose-500 focus:outline-none focus:ring-2 focus:ring-rose-300 rounded-full p-1 transition-colors duration-200"
							>
								<svg
									className="w-6 h-6"
									fill="none"
									stroke="currentColor"
									viewBox="0 0 24 24"
									xmlns="http://www.w3.org/2000/svg"
								>
									<path
										strokeLinecap="round"
										strokeLinejoin="round"
										strokeWidth="2"
										d="M6 18L18 6M6 6l12 12"
									/>
								</svg>
							</button>
						</div>

						{/* 내용 - 스크롤 가능 */}
						<div className="flex-1 overflow-y-auto p-6 space-y-6">
							<div className="bg-blue-50 border-l-4 border-blue-400 p-4 rounded">
								<p className="text-sm text-blue-800">
									💡 해당 주문의 해당 셀러(PREPARING 상태) 상품 전체를 배송 처리합니다. 운송장 번호와 택배사를 입력하세요.
								</p>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">주문 ID</label>
								<Input
									value={orderSellerShippingOrderId}
									onChange={(value) => setOrderSellerShippingOrderId(value)}
									placeholder="주문 ID를 입력하세요"
								/>
							</div>

							<div>
								<SellerSearchSelect
									upperLabel="판매자"
									placeholder="판매자명으로 검색"
									selectedSeller={
										orderSellerShippingSeller
											? { sellerId: orderSellerShippingSeller.sellerId, name: orderSellerShippingSeller.name }
											: null
									}
									onSellerChange={(seller) => {
										if (seller) {
											setOrderSellerShippingSeller({ sellerId: seller.sellerId, name: seller.name });
										} else {
											setOrderSellerShippingSeller(null);
										}
									}}
								/>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">택배사 유형</label>
								<select
									className="w-full border border-gray-300 rounded-lg px-4 py-2.5 focus:ring-2 focus:ring-rose-400 focus:border-transparent transition-all"
									value={orderSellerShippingCompanyType}
									onChange={(e) => setOrderSellerShippingCompanyType(e.target.value as ShippingCompanyType)}
								>
									{Object.values(ShippingCompanyType).map((type) => (
										<option
											key={type}
											value={type}
										>
											{type}
										</option>
									))}
								</select>
							</div>

							<div>
								<label className="block text-sm font-medium text-gray-700 mb-2">운송장 번호</label>
								<Input
									value={orderSellerShippingTrackingNumber}
									onChange={(value) => setOrderSellerShippingTrackingNumber(value)}
									placeholder="운송장 번호를 입력하세요"
								/>
							</div>
						</div>

						{/* 푸터 - 고정 버튼 영역 */}
						<div className="border-t border-gray-200 p-4 bg-gray-50">
							<div className="flex justify-end gap-3">
								<Button
									onButtonClicked={() => setShowOrderSellerShippingModal(false)}
									classNames="!bg-gray-500 !hover:bg-gray-600"
								>
									취소
								</Button>
								<Button
									onButtonClicked={handleOrderSellerShippingProcess}
									disabled={isSubmittingOrderSellerShipping}
									classNames="!bg-rose-400 !hover:bg-rose-500"
								>
									{isSubmittingOrderSellerShipping ? '처리 중...' : '배송 처리 확인'}
								</Button>
							</div>
						</div>
					</div>
				</>
			)}
			{showShipBatchUploadModal && (
				<Modal
					title="송장 일괄 등록"
					onClose={() => {
						setShowShipBatchUploadModal(false);
						setBatchShippingSeller(null);
						setSelectedCourier(null);
						setShipInfos([]);
					}}
				>
					<div className="flex gap-2 mb-4">
						{Object.values(ShippingCompanyType).map((company) => (
							<button
								key={company}
								onClick={() => setSelectedCourier(company)}
								className={`px-4 py-2 rounded border ${
									selectedCourier === company ? 'bg-blue-500 text-white border-blue-500' : 'bg-white text-gray-800 border-gray-300'
								}`}
							>
								{company}
							</button>
						))}
					</div>

					{selectedCourier && (
						<div
							key={selectedCourier}
							className="p-4 space-y-4"
						>
							<div className="mb-4">
								<SellerSearchSelect
									selectedSeller={batchShippingSeller}
									onSellerChange={(seller) => {
										setBatchShippingSeller(seller);
									}}
									upperLabel="판매자 선택"
									placeholder="판매자를 선택하세요"
								/>
							</div>
							<IconButton onButtonClicked={handleShipBatchDownload}>
								<img
									src={excelIcon}
									alt="excel"
									className="size-5"
								/>
								샘플 파일 다운로드
							</IconButton>

							<input
								type="file"
								accept=".xlsx,.xls"
								onChange={(e) => {
									const file = e.target.files?.[0];
									if (file) {
										processExcelFile(file);
									}
								}}
							/>

							<div className="flex justify-between">
								<Button
									onButtonClicked={enrollShipInBatch}
									disabled={isLoading}
								>
									{isLoading ? <SpinnerMedium /> : '업로드'}
								</Button>
							</div>
						</div>
					)}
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
									<option
										key={type}
										value={type}
									>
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
									<option
										key={company}
										value={company}
									>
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
							<Button onButtonClicked={() => setShowTrackingUpdateModal(false)}>취소</Button>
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
			{showRecreateTrackingModal && (
				<Modal
					title="송장 재생성"
					onClose={() => {
						setShowRecreateTrackingModal(false);
						setRecreateTrackingSeller(null);
						setRecreateTrackingOrderId('');
					}}
				>
					<div className="p-4 space-y-4">
						<div>
							<label className="block mb-1 text-sm font-medium text-gray-700">판매자</label>
							<SellerSearchSelect
								selectedSeller={recreateTrackingSeller}
								onSellerChange={(seller) => {
									if (seller) {
										const mapped = {
											...seller,
											value: seller.sellerId,
											name: seller.name,
										};
										setRecreateTrackingSeller(mapped);
									} else {
										setRecreateTrackingSeller(null);
									}
								}}
							/>
						</div>
						<Input
							label="주문번호"
							value={recreateTrackingOrderId}
							onChange={(value) => setRecreateTrackingOrderId(value)}
							placeholder="예: 123"
						/>
						<div className="flex gap-2 justify-end">
							<Button
								onButtonClicked={() => {
									setShowRecreateTrackingModal(false);
									setRecreateTrackingSeller(null);
									setRecreateTrackingOrderId('');
								}}
								disabled={isRecreating}
							>
								취소
							</Button>
							<Button
								onButtonClicked={handleRecreateTracking}
								disabled={isRecreating}
								className="bg-blue-600 hover:bg-blue-700"
							>
								{isRecreating ? '재생성 중...' : '송장 재생성'}
							</Button>
						</div>
					</div>
				</Modal>
			)}
			{showRedeliveryQuantityModal && selectedDetailItem && (
				<Modal
					title="재배송 수량 선택"
					onClose={() => {
						setShowRedeliveryQuantityModal(false);
						setPendingRedeliveryOrderItemId(null);
						setPendingRedeliveryUserId(null);
						setRedeliveryQuantity(1);
					}}
				>
					<div className="p-4 space-y-4">
						<div>
							<label className="block mb-1 text-sm font-medium text-gray-700">
								재배송 수량 (최대: {selectedDetailItem.quantity}개)
							</label>
							<input
								type="number"
								min="1"
								max={selectedDetailItem.quantity}
								value={redeliveryQuantity}
								onChange={(e) => {
									const value = parseInt(e.target.value, 10);
									if (!isNaN(value) && value >= 1 && value <= selectedDetailItem.quantity) {
										setRedeliveryQuantity(value);
									} else if (e.target.value === '') {
										setRedeliveryQuantity(1);
									}
								}}
								className="w-full border border-gray-300 rounded px-3 py-2"
								placeholder="재배송 수량을 입력하세요"
							/>
							<p className="mt-1 text-xs text-gray-500">
								주문 수량: {selectedDetailItem.quantity}개 중 {redeliveryQuantity}개 재배송
							</p>
						</div>
						<div className="flex gap-2 justify-end">
							<Button
								onButtonClicked={() => {
									setShowRedeliveryQuantityModal(false);
									setPendingRedeliveryOrderItemId(null);
									setPendingRedeliveryUserId(null);
									setRedeliveryQuantity(1);
								}}
								className="bg-gray-500 hover:bg-gray-600"
							>
								취소
							</Button>
							<Button
								onButtonClicked={submitRedeliveryQuantity}
								className="bg-blue-600 hover:bg-blue-700"
							>
								재배송 처리
							</Button>
						</div>
					</div>
				</Modal>
			)}
			{showDeliveryCompleteConfirmModal && selectedDetailItem && (
				<Modal
					title="배송 완료 확인"
					onClose={() => {
						setShowDeliveryCompleteConfirmModal(false);
						setPendingDeliveryCompleteOrderItemId(null);
						setDeliveryCompleteConfirmText('');
					}}
				>
					<div className="p-4 space-y-4">
						<div>
							<p className="mb-2 text-sm text-gray-700">배송 실패 상태의 주문 아이템을 배송 완료로 변경합니다.</p>
							<label className="block mb-1 text-sm font-medium text-gray-700">
								배송 완료 확인 텍스트 <span className="text-red-500">*</span>
							</label>
							<input
								type="text"
								value={deliveryCompleteConfirmText}
								onChange={(e) => setDeliveryCompleteConfirmText(e.target.value)}
								className="w-full border border-gray-300 rounded px-3 py-2"
								placeholder="예: 배송 완료로 변경합니다"
							/>
							<p className="mt-1 text-xs text-gray-500">배송 완료로 변경하는 것이 맞는지 확인하는 텍스트를 입력해주세요.</p>
						</div>
						<div className="flex gap-2 justify-end">
							<Button
								onButtonClicked={() => {
									setShowDeliveryCompleteConfirmModal(false);
									setPendingDeliveryCompleteOrderItemId(null);
									setDeliveryCompleteConfirmText('');
								}}
								className="bg-gray-500 hover:bg-gray-600"
							>
								취소
							</Button>
							<Button
								onButtonClicked={submitDeliveryComplete}
								className="bg-blue-600 hover:bg-blue-700"
								disabled={!deliveryCompleteConfirmText.trim()}
							>
								배송 완료 처리
							</Button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default OrderListPage;
