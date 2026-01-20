import authClient from 'apis/auth';
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from 'common/labels';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import Modal from 'components/Modal';
import { formatDateTime } from 'components/Table/Simple/presets';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useMemo, useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { columns } from './config';
import { OrderItemStatus, OrderItemStatuses } from '../../../common/enums';
import { toast } from 'react-toastify';
import { ShippingCompanyType } from 'common/constant';
import { useProductParams } from 'contexts/ProductParamContext';
import { SellerSearchSelect } from 'components/Search/seller-search';
import Input from '../../../components/Form/Input';
import Button from '../../../components/Form/Button';
import { isYesterday } from '../../../utils/date';
import { RedeliveryRequest } from '../../../share/dto/redelivery/redelivery.request';
import { AxiosError, HttpStatusCode } from 'axios';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';
import _ from 'lodash';
import Checkbox from 'components/Form/Checkbox';
import SpinnerMedium from 'components/Spinner/Medium';
import { randomString } from 'utils/math';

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
	const [showShippingModal, setShowShippingModal] = useState(false);
	const [shippingTrackingNumber, setShippingTrackingNumber] = useState('');

	// 체크박스 선택 관련 state
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [itemToOrderMap, setItemToOrderMap] = useState<Map<number, number>>(new Map());
	const [itemToSellerMap, setItemToSellerMap] = useState<Map<number, number>>(new Map());
	const [isPreparing, setIsPreparing] = useState(false);
	const [isCanceling, setIsCanceling] = useState(false);
	const [isCreatingTracxlogis, setIsCreatingTracxlogis] = useState(false);
	const [isRollingBackToPaid, setIsRollingBackToPaid] = useState(false);

	// URL에서 필터 상태 추적
	const currentFilterStatus = useMemo(() => {
		return searchParams.get('status') || '';
	}, [searchParams]);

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

	const onCheckboxChanged = useCallback(
		(checked: boolean, orderItemId: number) => {
			setSelectedIds((prev) => {
				const updated = checked ? [...prev, orderItemId] : prev.filter((id) => id !== orderItemId);
				setIsAllSelected(updated.length === allItemIds.length);
				return updated;
			});
		},
		[allItemIds.length],
	);

	const toggleAll = useCallback(
		(checked: boolean) => {
			setIsAllSelected(checked);
			setSelectedIds(checked ? [...allItemIds] : []);
		},
		[allItemIds],
	);

	useEffect(() => {
		setIsAllSelected(false);
		setSelectedIds([]);
	}, [refreshKey]);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'check',
				label: '선택',
				visible: true,
				render: (_value: any, _field: string, row: any) => (
					<div className="flex items-center space-x-1.5">
						<Checkbox
							checked={selectedIds.includes(row.orderItemId)}
							onChange={(checked) => onCheckboxChanged(checked, row.orderItemId)}
						/>
					</div>
				),
			},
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
		[selectedIds, onCheckboxChanged, openDetailModal],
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

	const renderAdminActionButtons = useCallback(
		(selectedDetailItem: any) => {
			const actions = getAvailableAdminActions(selectedDetailItem.status);
			const isPaid = selectedDetailItem.status === OrderItemStatus.PAID;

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
					{isPaid && (
						<Button
							classNames="!bg-blue-500 !hover:bg-blue-400"
							onButtonClicked={() => {
								setShippingTrackingNumber('');
								setShippingCompanyType(ShippingCompanyType.TRACXLOGIS);
								setShowShippingModal(true);
							}}
						>
							배송 처리
						</Button>
					)}
					<Button onButtonClicked={() => openUpdateShipmentModal()}>배송 정보 수정</Button>
				</div>
			);
		},
		[getAvailableAdminActions],
	);

	const openUpdateShipmentModal = () => {
		setShowUpdateShipmentModal(true);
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

	// PAID 상태: 상품준비중 처리
	const handlePrepare = useCallback(async () => {
		if (selectedIds.length === 0) {
			toast.warning('선택된 주문이 없습니다.');
			return;
		}
		if (!window.confirm('선택한 주문을 상품 준비 중으로 처리하시겠습니까?')) return;
		if (isPreparing) return;
		setIsPreparing(true);

		try {
			await authClient.patch('/order-items/prepare', { orderItemIds: selectedIds });
			console.log('[OrderLists] Prepared orderItemIds:', selectedIds);
			toast.success('상품 준비 중으로 처리되었습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			console.error('[OrderLists] handlePrepare error:', error);
			toast.error(error?.response?.data?.message || '상품 준비 중 처리 실패');
		} finally {
			setIsPreparing(false);
		}
	}, [selectedIds, isPreparing]);

	// PAID/PREPARING 상태: 주문취소 접수 처리
	const handleCancelRequest = useCallback(async () => {
		if (selectedIds.length === 0) {
			toast.warning('선택된 주문이 없습니다.');
			return;
		}
		if (isCanceling) return;
		setIsCanceling(true);

		try {
			const reason = prompt('취소 사유를 입력하세요:');
			if (!reason) {
				setIsCanceling(false);
				return;
			}
			const notifyCustomer = window.confirm('고객에게 알림을 보내시겠습니까?');
			await authClient.patch('/order-items/cancel-request', {
				orderItemIds: selectedIds,
				reason,
				notifyCustomer,
			});
			console.log('[OrderLists] Cancel requested for orderItemIds:', selectedIds);
			toast.success('주문 취소 접수가 처리되었습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			console.error('[OrderLists] handleCancelRequest error:', error);
			toast.error(error?.response?.data?.message || '주문 취소 접수 처리 실패');
		} finally {
			setIsCanceling(false);
		}
	}, [selectedIds, isCanceling]);

	// PREPARING 상태: Tracxlogis 주문 생성
	const createTracxlogisOrder = useCallback(async () => {
		if (selectedIds.length === 0) {
			toast.warning('선택된 주문이 없습니다.');
			return;
		}
		if (isCreatingTracxlogis) return;
		setIsCreatingTracxlogis(true);

		try {
			// selectedIds를 orderId로 변환
			const orderIds = Array.from(new Set(selectedIds.map((itemId) => itemToOrderMap.get(itemId)).filter((id) => id !== undefined) as number[]));
			if (orderIds.length === 0) {
				toast.error('주문 ID를 찾을 수 없습니다.');
				setIsCreatingTracxlogis(false);
				return;
			}

			// sellerId는 첫 번째 아이템에서 가져옴
			const firstSellerId = itemToSellerMap.get(selectedIds[0]);
			if (!firstSellerId) {
				toast.error('판매자 ID를 찾을 수 없습니다.');
				setIsCreatingTracxlogis(false);
				return;
			}

			const response = await authClient.post(
				'/shipping/tracxlogis/orders',
				{
					orderIds,
					sellerId: firstSellerId,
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

			console.log('[OrderLists] Tracxlogis order created for orderIds:', orderIds);
			toast.success('Tracxlogis 주문이 생성되었습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			console.error('[OrderLists] createTracxlogisOrder error:', error);
			toast.error(error?.response?.data?.message || 'Tracxlogis 주문 생성 실패');
		} finally {
			setIsCreatingTracxlogis(false);
		}
	}, [selectedIds, itemToOrderMap, itemToSellerMap, isCreatingTracxlogis]);

	// PREPARING 상태: 결제 완료로 되돌리기
	const handleRollbackToPaid = useCallback(async () => {
		if (selectedIds.length === 0) {
			toast.warning('선택된 주문이 없습니다.');
			return;
		}
		if (isRollingBackToPaid) return;
		setIsRollingBackToPaid(true);

		try {
			await authClient.patch('/order-items/rollback-to-paid', { orderItemIds: selectedIds });
			console.log('[OrderLists] Rolled back to paid for orderItemIds:', selectedIds);
			toast.success('결제 완료로 되돌렸습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			console.error('[OrderLists] handleRollbackToPaid error:', error);
			toast.error(error?.response?.data?.message || '결제 완료로 되돌리기 실패');
		} finally {
			setIsRollingBackToPaid(false);
		}
	}, [selectedIds, isRollingBackToPaid]);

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

				{(currentFilterStatus === 'PAID' || currentFilterStatus === 'PREPARING') && (
					<div className="flex gap-2 mb-4">
						{currentFilterStatus === 'PAID' && (
							<>
								<button
									className="bg-blue-500 text-white px-4 py-2 rounded disabled:opacity-50"
									onClick={handlePrepare}
									disabled={isPreparing || selectedIds.length === 0}
								>
									{isPreparing ? <SpinnerMedium /> : '상품준비중 처리'}
								</button>
								<button
									className="bg-red-500 text-white px-4 py-2 rounded disabled:opacity-50"
									onClick={handleCancelRequest}
									disabled={isCanceling || selectedIds.length === 0}
								>
									{isCanceling ? <SpinnerMedium /> : '주문취소 접수 처리'}
								</button>
							</>
						)}
						{currentFilterStatus === 'PREPARING' && (
							<>
								<button
									className="bg-green-500 text-white px-4 py-2 rounded disabled:opacity-50"
									onClick={createTracxlogisOrder}
									disabled={isCreatingTracxlogis || selectedIds.length === 0}
								>
									{isCreatingTracxlogis ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
								</button>
								<button
									className="bg-red-500 text-white px-4 py-2 rounded disabled:opacity-50"
									onClick={handleCancelRequest}
									disabled={isCanceling || selectedIds.length === 0}
								>
									{isCanceling ? <SpinnerMedium /> : '주문취소 접수 처리'}
								</button>
								<button
									className="bg-orange-500 text-white px-4 py-2 rounded disabled:opacity-50"
									onClick={handleRollbackToPaid}
									disabled={isRollingBackToPaid || selectedIds.length === 0}
								>
									{isRollingBackToPaid ? <SpinnerMedium /> : '결제 완료로 되돌리기'}
								</button>
							</>
						)}
					</div>
				)}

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
					customFetchData={(items: any[]) => {
						const ids = items.map((item) => item.orderItemId);
						setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));

						// itemToOrderMap, itemToSellerMap 업데이트 (Tracxlogis 주문 생성용)
						const newOrderMap = new Map<number, number>();
						const newSellerMap = new Map<number, number>();
						items.forEach((item) => {
							if (item.orderItemId && item.order?.orderId) {
								newOrderMap.set(item.orderItemId, item.order.orderId);
							}
							if (item.orderItemId && item.seller?.sellerId) {
								newSellerMap.set(item.orderItemId, item.seller.sellerId);
							}
						});
						setItemToOrderMap(newOrderMap);
						setItemToSellerMap(newSellerMap);

						return items;
					}}
				/>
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

			{showShippingModal && selectedDetailItem && (
				<Modal
					title="배송 처리"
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
		</Card>
	);
};

export default OrderListPage;
