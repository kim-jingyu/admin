import authClient from 'apis/axios/auth';
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from 'common/labels';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import IconButton from 'components/Form/Button/Icon';
import Checkbox from 'components/Form/Checkbox';
import Modal from 'components/Modal';
import { formatDateTime } from 'components/Table/Simple/presets';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { randomString } from 'utils/math';
import { columns } from './config';
import { ShippingCompanyType } from 'common/constant';

interface ReturnExchangeBasePageProps {
	actionType: string;
	title: string;
	description: string;
	fetchDataUrl: string;
	excelDownloadUrl: string;
	statusFilterItems: { name: string; value: string }[];
	showPickup: boolean;
	showRefund: boolean;
	showReship: boolean;
}

export default function ReturnExchangeBasePage({
	actionType,
	title,
	description,
	fetchDataUrl,
	excelDownloadUrl,
	statusFilterItems,
	showPickup,
	showRefund,
	showReship,
}: ReturnExchangeBasePageProps) {
	const [refreshKey, setRefreshKey] = useState(Date.now().toString());
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [rowMap, setRowMap] = useState<Record<number, any>>({});
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [actions, setActions] = useState<any[]>([]);
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([{ name: '전체 판매자', value: '' }]);

	const [showPickupModal, setShowPickupModal] = useState(false);
	const [showRefundModal, setShowRefundModal] = useState(false);
	const [refundAccount, setRefundAccount] = useState('');
	const [showReshipModal, setShowReshipModal] = useState(false);
	const [trackingNumber, setTrackingNumber] = useState('');
	const [shippingCompany, setShippingCompany] = useState('');
	const [showReasonModal, setShowReasonModal] = useState(false);
	const [reason, setReason] = useState('');
	const [showWithdrawModal, setShowWithdrawModal] = useState(false);
	const [withdrawReason, setWithdrawReason] = useState('');
	const [orderIds, setOrderIds] = useState<number[]>([]);
	const [selectedOrderIds, setSelectedOrderIds] = useState<number[]>([]);
	const [shippingCompanyType, setShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);

	const memoizedSellerFilterOptions = useMemo(() => sellerFilterOptions, [sellerFilterOptions]);

	const FILTERS = useMemo(
		() => [
			{
				label: '상태',
				field: 'status',
				items: statusFilterItems,
			},
			{
				label: '판매자',
				field: 'sellerId',
				items: memoizedSellerFilterOptions,
			},
		],
		[statusFilterItems, memoizedSellerFilterOptions],
	);

	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);
		try {
			const res = await authClient.get(`/order-items/${row.orderItemId}/actions`);
			console.log('[ReturnExchangeBasePage] Fetched actions for orderItemId:', row.orderItemId, res.data.data);
			setActions(res.data.data || []);
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to fetch actions:', err);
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
							checked={selectedIds.includes(row.orderItemId)}
							onChange={(checked) => {
								setSelectedIds((prev) => (checked ? [...prev, row.orderItemId] : prev.filter((id) => id !== row.orderItemId)));
								setSelectedOrderIds((prev) =>
									checked ? [...prev, row.order.orderId] : prev.filter((id) => id !== row.order.orderId),
								);
							}}
						/>
						<IconButton onButtonClicked={() => openDetailModal(row)}>
							<div className="text-xs">상세보기</div>
						</IconButton>
					</div>
				),
				align: 'center' as const,
			},
			...columns,
		],
		[openDetailModal, selectedIds],
	);

	// Fetch sellers
	useEffect(() => {
		const fetchSellers = async () => {
			try {
				const res = await authClient.get('/sellers');
				const sellers = res.data?.data?.items || [];
				const options = [{ name: '전체 판매자', value: '' }, ...sellers.map((s: any) => ({ name: s.name, value: s.sellerId.toString() }))];
				console.log('[ReturnExchangeBasePage] Fetched sellerFilterOptions:', options);
				setSellerFilterOptions(options);
			} catch (err) {
				console.error('[ReturnExchangeBasePage] Failed to fetch sellers:', err);
			}
		};

		fetchSellers();
	}, []);

	const handlePickupRequest = useCallback(async () => {
		if (selectedIds.length === 0) return alert('주문을 선택하세요.');
		try {
			await authClient.patch(`/order-items/${actionType}/request-pickup`, {
				orderItemIds: selectedIds,
			});
			console.log('[ReturnExchangeBasePage] Pickup requested for orderItemIds:', selectedIds);
			alert('수거 요청 처리 완료');
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to request pickup:', err);
			alert('수거 요청 처리 실패');
		}
	}, [actionType, selectedIds]);

	const handleRefundRequest = useCallback(() => {
		if (selectedIds.length === 0) return alert('주문을 선택하세요.');
		setShowRefundModal(true);
	}, [selectedIds]);

	const handleOpenRefundComplete = useCallback(async () => {
		if (selectedIds.length === 0) return alert('주문을 선택하세요.');
		if (!window.confirm('반품 완료 처리하시겠습니까?')) return;
		try {
			await authClient.patch(`/order-items/return/complete`, {
				orderItemIds: selectedIds,
			});
			console.log('[ReturnManagementPage] Refund completed for orderItemIds:', selectedIds);
			alert('반품 완료 처리됨');
			setSelectedIds([]);
			setSelectedOrderIds([]);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnManagementPage] Failed to complete refund:', err);
			alert('반품 완료 처리 실패');
		}
	}, [selectedIds]);

	const submitRefund = useCallback(async () => {
		try {
			await authClient.patch(`/order-items/${actionType}/request-refund`, {
				orderItemIds: selectedIds,
				refundAccount,
			});
			console.log('[ReturnExchangeBasePage] Refund requested for orderItemIds:', selectedIds);
			alert('반품 요청 완료');
			setShowRefundModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to request refund:', err);
			alert('반품 요청 실패');
		}
	}, [actionType, selectedIds, refundAccount]);

	const handleReship = useCallback(() => {
		if (selectedIds.length !== 1) return alert('하나만 선택하세요.');
		setShowReshipModal(true);
	}, [selectedIds]);

	const submitReship = useCallback(async () => {
		try {
			for (const orderId of selectedOrderIds) {
				await authClient.patch(`/orders/${orderId}/exchange`);
			}
			await authClient.patch(`/order-items/${actionType}/reship`, {
				orderItemId: selectedIds[0],
				trackingNumber,
				shippingCompanyType,
				shippingCompany,
			});
			console.log('[ReturnExchangeBasePage] Reship processed for orderItemId:', selectedIds[0]);
			alert('교환 상품 재배송 완료');
			setShowReshipModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to process reship:', err);
			alert('재배송 처리 실패');
		}
	}, [actionType, selectedIds, selectedOrderIds, trackingNumber, shippingCompanyType, shippingCompany]);

	const handleChangeReason = useCallback(() => {
		if (selectedIds.length !== 1) return alert('하나만 선택하세요.');
		setShowReasonModal(true);
	}, [selectedIds]);

	const submitChangeReason = useCallback(async () => {
		try {
			await authClient.patch(`/order-items/${actionType}/change-reason`, {
				orderItemId: selectedIds[0],
				reason,
			});
			console.log('[ReturnExchangeBasePage] Reason changed for orderItemId:', selectedIds[0]);
			alert('사유 변경 완료');
			setShowReasonModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to change reason:', err);
			alert('사유 변경 실패');
		}
	}, [actionType, selectedIds, reason]);

	const handleWithdraw = useCallback(() => {
		if (selectedIds.length !== 1) return alert('하나만 선택하세요.');
		setShowWithdrawModal(true);
	}, [selectedIds]);

	const submitWithdraw = useCallback(async () => {
		try {
			await authClient.patch(`/order-items/${actionType}/withdraw`, {
				orderItemIds: selectedIds,
				reason: withdrawReason,
			});
			alert('철회 처리 완료');
			setShowWithdrawModal(false);
			setRefreshKey(randomString());
		} catch (err) {
			console.error('[ReturnExchangeBasePage] Failed to process withdraw:', err);
			alert('철회 처리 실패');
		}
	}, [actionType, selectedIds, withdrawReason]);

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		if (shippingCompanyType) {
			params.set('shippingCompanyType', shippingCompanyType);
		}
		return excelDownloadUrl ? `${excelDownloadUrl}?${params.toString()}` : '';
	}, [shippingCompanyType]);

	return (
		<Card>
			<div className="p-4">
				<PageTitle>{title}</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{description}</p>

				<div className="flex gap-2 mb-4">
					{showPickup && (
						<button
							className="bg-blue-500 text-white px-4 py-2 rounded"
							onClick={handlePickupRequest}
						>
							수거 요청 처리
						</button>
					)}
					{showRefund && (
						<button
							className="bg-blue-500 text-white px-4 py-2 rounded"
							onClick={handleRefundRequest}
						>
							반품 요청 처리
						</button>
					)}
					<button
						className="bg-blue-500 text-white px-4 py-2 rounded"
						onClick={handleOpenRefundComplete}
					>
						반품 완료 처리
					</button>
					{showReship && (
						<button
							className="bg-blue-500 text-white px-4 py-2 rounded"
							onClick={handleReship}
						>
							교환 상품 재배송 처리
						</button>
					)}
					<button
						className="bg-green-500 text-white px-4 py-2 rounded"
						onClick={handleChangeReason}
					>
						사유 변경 처리
					</button>
					<button
						className="bg-red-500 text-white px-4 py-2 rounded"
						onClick={handleWithdraw}
					>
						철회 처리
					</button>
				</div>

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl={fetchDataUrl}
					filters={FILTERS}
					rangePickerOptions={rangePickerOptions}
					excelDownloadUrl={downloadUrl}
					excelFileName={`${title}.xlsx`}
					randomKeyExternal={refreshKey}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
					windowSize={50}
				/>
			</div>

			{showDetailModal && selectedDetailItem && (
				<Modal
					title="상세 내역"
					onClose={() => setShowDetailModal(false)}
				>
					<div className="p-4 space-y-4">
						<p>주문번호: {selectedDetailItem.order?.orderId}</p>
						<p>상태: {selectedDetailItem.status}</p>
						<p>상품명: {selectedDetailItem.product?.name}</p>
						<p>운송장: {selectedDetailItem.trackingNumber || '-'}</p>
						<p>택배사: {selectedDetailItem.shippingCompany || '-'}</p>
						<p>반품 계좌: {selectedDetailItem.refundAccount || '-'}</p>
						<hr />
						<h3 className="font-semibold">변경 이력</h3>
						{actions.length > 0 ? (
							<table className="w-full text-sm border">
								<thead>
									<tr className="bg-gray-100">
										<th className="border px-2 py-1">유형</th>
										<th className="border px-2 py-1">상태</th>
										<th className="border px-2 py-1">사유</th>
										<th className="border px-2 py-1">일시</th>
									</tr>
								</thead>
								<tbody>
									{actions.map((a, i) => (
										<tr key={i}>
											<td className="border px-2 py-1 text-center">{a.actionType}</td>
											<td className="border px-2 py-1 text-center">{getOrderActionStatusLabel(a.status)}</td>
											<td className="border px-2 py-1">{getOrderActionReasonLabel(a)}</td>
											<td className="border px-2 py-1 text-center">{formatDateTime(a.createdAt)}</td>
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
					title="반품 요청 처리"
					onClose={() => setShowRefundModal(false)}
				>
					<div className="p-4 space-y-4">
						<p>반품 계좌 (선택)</p>
						<input
							className="w-full border p-2 rounded"
							placeholder="우리은행 1234567890"
							value={refundAccount}
							onChange={(e) => setRefundAccount(e.target.value)}
						/>
						<Button onButtonClicked={submitRefund}>반품 요청 처리</Button>
					</div>
				</Modal>
			)}
			{showReshipModal && (
				<Modal
					title="교환 상품 재배송 입력"
					onClose={() => setShowReshipModal(false)}
				>
					<div className="p-4 space-y-4">
						<div>
							<label className="block mb-1 text-sm font-medium">택배사 유형</label>
							<select
								className="w-full border p-2 rounded"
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
							<label className="block mb-1 text-sm font-medium">운송장 번호</label>
							<input
								className="w-full border p-2 rounded"
								placeholder="123456789"
								value={trackingNumber}
								onChange={(e) => setTrackingNumber(e.target.value)}
							/>
						</div>
						<div>
							<label className="block mb-1 text-sm font-medium">택배사</label>
							<input
								className="w-full border p-2 rounded"
								placeholder="CJ대한통운"
								value={shippingCompany}
								onChange={(e) => setShippingCompany(e.target.value)}
							/>
						</div>
						<Button onButtonClicked={submitReship}>재배송 처리</Button>
					</div>
				</Modal>
			)}
			{showReasonModal && (
				<Modal
					title="사유 변경"
					onClose={() => setShowReasonModal(false)}
				>
					<div className="p-4 space-y-4">
						<select
							className="w-full border p-2 rounded"
							value={reason}
							onChange={(e) => setReason(e.target.value)}
						>
							<option value="CHANGE_OF_MIND">단순 변심</option>
							<option value="DEFECTIVE">상품 불량</option>
							<option value="DELAY">배송 지연</option>
							<option value="SOLD_OUT">상품 품절</option>
							<option value="ETC">기타</option>
						</select>
						<Button onButtonClicked={submitChangeReason}>사유 변경</Button>
					</div>
				</Modal>
			)}
			{showWithdrawModal && (
				<Modal
					title="반품/교환 철회 처리"
					onClose={() => setShowWithdrawModal(false)}
				>
					<div className="p-4 space-y-4">
						<textarea
							className="w-full border p-2 rounded"
							placeholder="철회 사유 입력"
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
		</Card>
	);
}
