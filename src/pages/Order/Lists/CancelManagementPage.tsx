import authClient from 'apis/axios/auth';
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from 'common/labels';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import Modal from 'components/Modal';
import { formatDateTime } from 'components/Table/Simple/presets';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { cancelManagementColumns } from './config';
import Button from 'components/Form/Button';
import { randomString } from 'utils/math';
import Checkbox from 'components/Form/Checkbox';
import { ShippingCompanyType } from 'common/constant';
import Input from '../../../components/Form/Input';
import { is2DaysAfter } from '../../../utils/date';
import { toast } from 'react-toastify';
import { AxiosError, HttpStatusCode } from 'axios';
import { PaymentMethodEn } from '../../../share/enum/payment-method.enum';

const CancelManagementPage = () => {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [selectedOrderId, setSelectedOrderId] = useState<number | null>(null);
	const [selectedSellerId, setSelectedSellerId] = useState<number | null>(null);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [detailModalItem, setDetailModalItem] = useState<any | null>(null);
	const [actions, setActions] = useState<any[]>([]);
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [showRefundModal, setShowRefundModal] = useState(false);
	const [refundAccount, setRefundAccount] = useState('');
	const [showReasonModal, setShowReasonModal] = useState(false);
	const [cancelReason, setCancelReason] = useState('');
	const [showWithdrawModal, setShowWithdrawModal] = useState(false);
	const [withdrawReason, setWithdrawReason] = useState('');
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([{ name: '전체 판매자', value: '' }]);
	const [shippingCompanyType, setShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);
	const [refundAmount, setRefundAmount] = useState<string | null>(null);
	const [showRefundAmountModal, setShowRefundAmountModal] = useState(false);
	const [showWithdrawGuideModal, setShowWithdrawGuideModal] = useState(false);
	const [showRefundApproveGuideModal, setShowRefundApproveGuideModal] = useState(false);
	const [showRefundCompleteGuideModal, setShowRefundCompleteGuideModal] = useState(false);

	// Memoize RANGE_PICKER_OPTIONS
	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const memoizedSellerFilterOptions = useMemo(() => sellerFilterOptions, [sellerFilterOptions]);

	const FILTERS = useMemo(
		() => [
			{
				label: '상태',
				field: 'status',
				items: [
					{ name: '모든 상태', value: '' },
					{ name: '취소 요청', value: 'CANCEL_REQUESTED' },
					{ name: '취소 진행중', value: 'CANCELED_PENDING' },
				],
			},
			{
				label: '판매자',
				field: 'sellerId',
				items: memoizedSellerFilterOptions,
			},
		],
		[memoizedSellerFilterOptions],
	);

	const onCheckboxChanged = useCallback((checked: boolean, row: any) => {
		const orderId = row.order?.orderId ?? null;
		if (!orderId) return;

		if (checked) {
			setSelectedOrderId(orderId);
			const sellerId = row.seller?.sellerId ?? row.sellerId ?? null;
			setSelectedSellerId(sellerId != null ? Number(sellerId) : null);
			setSelectedDetailItem(row);
		} else {
			setSelectedOrderId(null);
			setSelectedSellerId(null);
			setSelectedDetailItem(null);
		}
	}, []);

	const openDetailModal = useCallback(async (row: any) => {
		setDetailModalItem(row);
		setShowDetailModal(true);
		try {
			const res = await authClient.get(`/order-items/${row.orderItemId}/actions`);
			console.log('[CancelManagementPage] Fetched actions for orderItemId:', row.orderItemId, res.data.data);
			setActions(res.data.data || []);
		} catch (err) {
			console.error('[CancelManagementPage] Failed to fetch actions:', err);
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
						<Checkbox
							checked={
								selectedOrderId === row.order?.orderId &&
								(selectedSellerId ?? undefined) === (row.seller?.sellerId ?? row.sellerId ?? undefined)
							}
							onChange={(checked) => onCheckboxChanged(checked, row)}
						/>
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
			...cancelManagementColumns,
		],
		[selectedOrderId, selectedSellerId, onCheckboxChanged, openDetailModal],
	);

	// Fetch sellers
	useEffect(() => {
		const fetchSellers = async () => {
			try {
				const res = await authClient.get('/sellers');
				const sellers = res.data?.data?.items || [];
				const options = [
					{ name: '전체 판매자', value: '' },
					...sellers.map((seller: any) => ({
						name: seller.name,
						value: seller.sellerId.toString(),
					})),
				];
				console.log('[CancelManagementPage] Fetched sellerFilterOptions:', options);
				setSellerFilterOptions(options);
			} catch (error) {
				console.error('[CancelManagementPage] Failed to fetch sellers:', error);
			}
		};

		fetchSellers();
	}, []);

	// Clear selection on refresh
	useEffect(() => {
		setSelectedOrderId(null);
		setSelectedSellerId(null);
		setRefundAmount(null);
	}, [refreshKey]);

	type GuideType = 'WITHDRAW' | 'REFUND_APPROVE' | 'REFUND_COMPLETE';

	const [guideType, setGuideType] = useState<GuideType | null>(null);

	const guideConfig = useMemo(() => {
		if (!guideType) return null;

		const common = {
			title: '안내',
			onClose: () => setGuideType(null),
			onCancel: () => setGuideType(null),
		};

		switch (guideType) {
			case 'WITHDRAW':
				return {
					...common,
					message: '선택된 모든 주문이 취소 철회됩니다.',
					onConfirm: () => {
						setGuideType(null);
						setWithdrawReason('');
						setShowWithdrawModal(true);
					},
				};

			case 'REFUND_APPROVE':
				return {
					...common,
					message: '선택된 주문에 대해 취소 요청 처리를 진행합니다.',
					onConfirm: () => {
						setGuideType(null);
						setRefundAccount('');
						setShowRefundModal(true);
					},
				};

			case 'REFUND_COMPLETE':
				return {
					...common,
					message: '선택된 주문에 대해 취소 완료 처리를 진행합니다.',
					onConfirm: async () => {
						setGuideType(null);
						setRefundAmount(null);
						if (!selectedDetailItem) {
							toast.error('주문을 선택하세요. (목록에서 체크)');
							return;
						}

						switch (selectedDetailItem.order.paymentMethod) {
							case PaymentMethodEn.BANK_TRANSFER: {
								if (!is2DaysAfter(new Date(selectedDetailItem.createdAt))) {
									toast.error('해외 매입 건에 대한 환불은 주문 완료 후 2일 후부터 가능합니다.');
									return;
								}
								await handleOpenRefundComplete();
								break;
							}
							case PaymentMethodEn.CREDIT_CARD: {
								setShowRefundAmountModal(true);
								break;
							}
							case PaymentMethodEn.KOMOJU_KONBINI: {
								setShowRefundAmountModal(true);
								break;
							}
							default:
								break;
						}
					},
				};
		}
	}, [guideType, selectedDetailItem]);

	const submitRefund = useCallback(async () => {
		if (!window.confirm('취소 요청 처리를 진행하시겠습니까?')) return;
		try {
			const body: { sellerId?: number } = {};
			if (selectedSellerId != null) body.sellerId = selectedSellerId;
			await authClient.patch(`/orders/${selectedOrderId}/cancel/refund-approve`, body);
			alert('취소 요청 처리 완료');
			setShowRefundModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[CancelManagementPage] Failed to request refund:', err);
			const message = err instanceof AxiosError ? err.response?.data?.message : null;
			toast.error(message || '이미 처리된 상품이거나 존재하지 않는 상품입니다.');
		}
	}, [selectedOrderId, selectedSellerId]);

	const handleOpenRefundComplete = useCallback(async () => {
		if (!selectedOrderId) {
			toast.error('주문을 선택하세요.');
			return;
		}
		if (!selectedDetailItem) {
			toast.error('주문을 선택하세요. (목록에서 체크)');
			return;
		}

		if (
			[PaymentMethodEn.KOMOJU_KONBINI, PaymentMethodEn.CREDIT_CARD].includes(selectedDetailItem.order.paymentMethod) &&
			(!refundAmount || isNaN(Number(refundAmount)) || Number(refundAmount) <= 0)
		) {
			toast.error('유효한 취소 금액을 입력하세요.');
			return;
		}

		try {
			const body: { orderItemId: number; refundAmount: number; sellerId?: number } = {
				orderItemId: selectedDetailItem?.orderItemId ?? selectedOrderId ?? 0,
				refundAmount: Number(refundAmount),
			};
			if (selectedSellerId != null) body.sellerId = selectedSellerId;
			const response = await authClient.patch(`/orders/${selectedOrderId}/cancel/refund-complete`, body);

			if (response.status === HttpStatusCode.Ok) {
				toast.success('취소 완료 처리됨');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response.data.message);
			}
		} finally {
			setRefreshKey(randomString());
			setShowRefundAmountModal(false);
		}
	}, [
		refundAmount,
		selectedOrderId,
		selectedSellerId,
		selectedDetailItem?.orderItemId,
		selectedDetailItem?.createdAt,
		selectedDetailItem?.order?.paymentMethod,
	]);

	const handleOpenChangeReason = useCallback(() => {
		if (!selectedOrderId) return alert('주문을 선택하세요.');
		setCancelReason('CHANGE_OF_MIND');
		setShowReasonModal(true);
	}, [selectedOrderId]);

	const submitChangeReason = useCallback(async () => {
		try {
			const body: { reason: string; sellerId?: number } = { reason: cancelReason };
			if (selectedSellerId != null) body.sellerId = selectedSellerId;
			await authClient.patch(`/orders/${selectedOrderId}/cancel/change-reason`, body);
			alert('사유 변경 완료');
			setShowReasonModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[CancelManagementPage] Failed to change reason:', err);
			const message = err instanceof AxiosError ? err.response?.data?.message : null;
			toast.error(message || '사유 변경 실패');
		}
	}, [selectedOrderId, selectedSellerId, cancelReason]);

	const handleOpenRefundApprove = useCallback(() => {
		if (!selectedOrderId) return alert('주문을 선택하세요.');
		setGuideType('REFUND_APPROVE');
	}, [selectedOrderId]);

	const handleOpenRefundCompleteGuide = useCallback(() => {
		if (!selectedOrderId) return alert('주문을 선택하세요.');
		setGuideType('REFUND_COMPLETE');
	}, [selectedOrderId]);

	const handleOpenWithdraw = useCallback(() => {
		if (!selectedOrderId) return alert('주문을 선택하세요.');
		setGuideType('WITHDRAW');
	}, [selectedOrderId]);

	const submitWithdraw = useCallback(async () => {
		try {
			const body: { reason: string; sellerId?: number } = {
				reason: withdrawReason || '관리자에 의해 취소 철회됨',
			};
			if (selectedSellerId != null) body.sellerId = selectedSellerId;
			await authClient.patch(`/orders/${selectedOrderId}/cancel/withdraw`, body);
			alert('취소 철회 완료');
			setShowWithdrawModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[CancelManagementPage] Failed to process withdraw:', err);
			const message = err instanceof AxiosError ? err.response?.data?.message : null;
			toast.error(message || '이미 처리된 상품이거나 존재하지 않는 상품입니다.');
		}
	}, [selectedOrderId, selectedSellerId, withdrawReason]);

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		if (shippingCompanyType) {
			params.set('shippingCompanyType', shippingCompanyType);
		}
		return `/order-items/cancel/excel?${params.toString()}`;
	}, [shippingCompanyType]);

	return (
		<Card>
			<div className="p-4">
				<PageTitle>취소 관리</PageTitle>
				<p className="text-sm text-gray-500 mb-4">※ 취소 관리 목록입니다.</p>

				<div className="flex gap-2 mb-4">
					<button
						className="bg-blue-500 text-white px-4 py-2 rounded"
						onClick={handleOpenRefundApprove}
					>
						취소 요청 처리
					</button>
					<button
						className="bg-blue-500 text-white px-4 py-2 rounded"
						onClick={handleOpenRefundCompleteGuide}
					>
						취소 완료 처리
					</button>
					<button
						className="bg-green-500 text-white px-4 py-2 rounded"
						onClick={handleOpenChangeReason}
					>
						취소 사유 변경 처리
					</button>
					<button
						className="bg-red-500 text-white px-4 py-2 rounded"
						onClick={handleOpenWithdraw}
					>
						취소 철회 처리
					</button>
				</div>

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items/cancel"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl={downloadUrl}
					excelFileName="cancel-management.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={50}
					isStickyFirstCol={true}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
				/>
			</div>
			{guideConfig && (
				<Modal
					title={guideConfig.title}
					onClose={guideConfig.onClose}
				>
					<div className="p-4 space-y-4">
						<p className="text-sm text-gray-700">{guideConfig.message}</p>

						<div className="flex justify-end gap-2">
							<button
								className="px-4 py-2 rounded border"
								onClick={guideConfig.onCancel}
							>
								취소
							</button>

							<button
								className="px-4 py-2 rounded bg-blue-600 text-white"
								onClick={guideConfig.onConfirm}
							>
								확인
							</button>
						</div>
					</div>
				</Modal>
			)}

			{showDetailModal && detailModalItem && (
				<Modal
					title="주문 상세 내역"
					onClose={() => {
						setShowDetailModal(false);
						setDetailModalItem(null);
						setActions([]);
					}}
				>
					<div className="p-4 space-y-4">
						<p>상세주문번호: {detailModalItem.orderItemId}</p>
						<p>주문번호: {detailModalItem.order?.orderId}</p>
						<p>상태: {detailModalItem.status}</p>
						<p>상품명: {detailModalItem.product?.name}</p>
						<p>운송장: {detailModalItem.trackingNumber || '-'}</p>
						<p>택배사: {detailModalItem.shippingCompany || '-'}</p>
						<p>취소 계좌: {detailModalItem.refundAccount || '-'}</p>
						<hr />
						<h3 className="font-semibold">변경 이력</h3>
						{actions.length > 0 ? (
							<table className="w-full text-sm border">
								<thead>
									<tr className="bg-gray-100">
										<th className="border px-2 py-1">유형</th>
										<th className="border px-2 py-1">상태</th>
										<th className="border px-2 py-1">사유</th>
										<th className="border px-2 py-1">변경일시</th>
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
					</div>
				</Modal>
			)}

			{showRefundModal && (
				<Modal
					title="취소 요청 처리"
					onClose={() => setShowRefundModal(false)}
				>
					<div className="p-4 space-y-4">
						<p>취소 계좌 (선택)</p>
						<input
							className="w-full border p-2 rounded"
							placeholder="우리은행 1234567890"
							value={refundAccount}
							onChange={(e) => setRefundAccount(e.target.value)}
						/>
						<Button onButtonClicked={submitRefund}>취소 요청 처리</Button>
					</div>
				</Modal>
			)}

			{showReasonModal && (
				<Modal
					title="취소 사유 변경"
					onClose={() => setShowReasonModal(false)}
				>
					<div className="p-4 space-y-4">
						<select
							className="w-full border p-2 rounded"
							value={cancelReason}
							onChange={(e) => setCancelReason(e.target.value)}
						>
							<option value="CHANGE_OF_MIND">단순 변심</option>
							<option value="DEFECTIVE">상품 불량</option>
							<option value="DELAY">배송 지연</option>
							<option value="SOLD_OUT">상품 품절</option>
							<option value="ETC">기타</option>
						</select>
						<Button onButtonClicked={submitChangeReason}>변경</Button>
					</div>
				</Modal>
			)}

			{showWithdrawModal && (
				<Modal
					title="취소 철회 처리"
					onClose={() => setShowWithdrawModal(false)}
				>
					<div className="p-4 space-y-4">
						<textarea
							className="w-full border p-2 rounded"
							placeholder="철회 사유"
							value={withdrawReason}
							onChange={(e) => setWithdrawReason(e.target.value)}
						/>
						<Button onButtonClicked={submitWithdraw}>철회 처리</Button>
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
						<Button onButtonClicked={() => handleOpenRefundComplete()}>취소 완료</Button>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default CancelManagementPage;
