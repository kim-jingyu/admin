// pages/admin/order/ReturnExchangeManagementPage.tsx

import authClient from "apis/auth";
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from "common/labels";
import Card from "components/Card";
import Button from "components/Form/Button";
import IconButton from "components/Form/Button/Icon";
import Checkbox from "components/Form/Checkbox";
import Modal from "components/Modal";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState } from "react";
import { randomString } from "utils/math";
import { columns } from "./config";

// Props 정의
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
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([]);

	const [showPickupModal, setShowPickupModal] = useState(false);
	const [showRefundModal, setShowRefundModal] = useState(false);
	const [refundAccount, setRefundAccount] = useState("");
	const [showReshipModal, setShowReshipModal] = useState(false);
	const [trackingNumber, setTrackingNumber] = useState("");
	const [shippingCompany, setShippingCompany] = useState("");

	const [showReasonModal, setShowReasonModal] = useState(false);
	const [reason, setReason] = useState("");

	const [showWithdrawModal, setShowWithdrawModal] = useState(false);
	const [withdrawReason, setWithdrawReason] = useState("");

	const FILTERS = [
		{
			label: "상태",
			field: "status",
			items: [
				{ name: "전체", value: "" },
				{ name: "반품 접수", value: "RETURN_REQUESTED" },
				{ name: "반품 환불 요청", value: "RETURNED_PENDING" },
				{ name: "반품 완료", value: "RETURNED" },
				{ name: "교환 접수", value: "EXCHANGE_REQUESTED" },
				{ name: "교환 완료", value: "EXCHANGED" },
			],
		},
		{
			label: "판매자",
			field: "sellerId",
			items: sellerFilterOptions,
		},
	];

	useEffect(() => {
		const fetchSellers = async () => {
			try {
				const res = await authClient.get("/sellers");
				const sellers = res.data?.data?.items || [];
				const options = [{ name: "전체 판매자", value: "" }, ...sellers.map((s: any) => ({ name: s.name, value: s.sellerId.toString() }))];
				setSellerFilterOptions(options);
			} catch (err) {
				console.error("판매자 목록 불러오기 실패", err);
			}
		};

		fetchSellers();
	}, []);

	const openDetailModal = async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);
		try {
			const res = await authClient.get(`/order-items/${row.orderItemId}/actions`);
			setActions(res.data.data || []);
		} catch (err) {
			alert("상세 정보를 불러오는 데 실패했습니다.");
		}
	};

	const handlePickupRequest = async () => {
		if (selectedIds.length === 0) return alert("주문을 선택하세요.");
		await authClient.patch("/order-items/" + actionType + "/request-pickup", {
			orderItemIds: selectedIds,
		});
		alert("수거 요청 처리 완료");
		setRefreshKey(randomString());
	};

	const handleRefundRequest = () => {
		if (selectedIds.length === 0) return alert("주문을 선택하세요.");
		setShowRefundModal(true);
	};

	const submitRefund = async () => {
		await authClient.patch("/order-items" + actionType + "request-refund", {
			orderItemIds: selectedIds,
			refundAccount,
		});
		alert("환불 요청 완료");
		setShowRefundModal(false);
		setRefreshKey(randomString());
	};

	const handleReship = () => {
		if (selectedIds.length !== 1) return alert("하나만 선택하세요.");
		setShowReshipModal(true);
	};

	const submitReship = async () => {
		await authClient.patch("/order-items" + actionType + "reship", {
			orderItemId: selectedIds[0],
			trackingNumber,
			shippingCompany,
		});
		alert("교환 상품 재배송 완료");
		setShowReshipModal(false);
		setRefreshKey(randomString());
	};

	const handleChangeReason = () => {
		if (selectedIds.length !== 1) return alert("하나만 선택하세요.");
		setShowReasonModal(true);
	};

	const submitChangeReason = async () => {
		await authClient.patch("/order-items" + actionType + "change-reason", {
			orderItemId: selectedIds[0],
			reason,
		});
		alert("사유 변경 완료");
		setShowReasonModal(false);
		setRefreshKey(randomString());
	};

	const handleWithdraw = () => {
		if (selectedIds.length !== 1) return alert("하나만 선택하세요.");
		setShowWithdrawModal(true);
	};

	const submitWithdraw = async () => {
		await authClient.patch("/order-items" + actionType + "withdraw", {
			orderItemId: selectedIds[0],
			reason: withdrawReason,
		});
		alert("철회 처리 완료");
		setShowWithdrawModal(false);
		setRefreshKey(randomString());
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (_value, _field: string, row: any) => (
				<div className="flex items-center space-x-1.5">
					<Checkbox
						checked={selectedIds.includes(row.orderItemId)}
						onChange={(checked) => {
							setSelectedIds((prev) => (checked ? [...prev, row.orderItemId] : prev.filter((id) => id !== row.orderItemId)));
						}}
					/>
					<IconButton onButtonClicked={() => openDetailModal(row)}>
						<div className="text-xs">상세보기</div>
					</IconButton>
				</div>
			),
			align: "center" as const,
		},
		...columns,
	];

	return (
		<Card>
			<div className="p-4">
				<PageTitle>{title}</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{description}</p>

				<div className="flex gap-2 mb-4">
					{showPickup && (
						<button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={handlePickupRequest}>
							수거 요청 처리
						</button>
					)}
					{showRefund && (
						<button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={handleRefundRequest}>
							환불 요청 처리
						</button>
					)}
					{showReship && (
						<button className="bg-blue-500 text-white px-4 py-2 rounded" onClick={handleReship}>
							교환 상품 재배송 처리
						</button>
					)}
					<button className="bg-green-500 text-white px-4 py-2 rounded" onClick={handleChangeReason}>
						사유 변경 처리
					</button>
					<button className="bg-red-500 text-white px-4 py-2 rounded" onClick={handleWithdraw}>
						철회 처리
					</button>
				</div>

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl={fetchDataUrl}
					filters={[
						{
							label: "상태",
							field: "status",
							items: statusFilterItems,
						},
						{
							label: "판매자",
							field: "sellerId",
							items: sellerFilterOptions,
						},
					]}
					rangePickerOptions={[
						{ label: "모든 날짜", field: "" },
						{ label: "주문일", field: "created_at" },
					]}
					excelDownloadUrl={excelDownloadUrl}
					excelFileName={`${title}.xlsx`}
					randomKeyExternal={refreshKey}
				/>
			</div>

			{showDetailModal && selectedDetailItem && (
				<Modal title="상세 내역" onClose={() => setShowDetailModal(false)}>
					<div className="p-4 space-y-4">
						<p>주문번호: {selectedDetailItem.order?.orderId}</p>
						<p>상태: {selectedDetailItem.status}</p>
						<p>상품명: {selectedDetailItem.product?.name}</p>
						<p>운송장: {selectedDetailItem.trackingNumber || "-"}</p>
						<p>택배사: {selectedDetailItem.shippingCompany || "-"}</p>
						<p>환불 계좌: {selectedDetailItem.refundAccount || "-"}</p>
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
				<Modal title="환불 요청 처리" onClose={() => setShowRefundModal(false)}>
					<div className="p-4 space-y-4">
						<p>환불 계좌 (선택)</p>
						<input
							className="w-full border p-2 rounded"
							placeholder="우리은행 1234567890"
							value={refundAccount}
							onChange={(e) => setRefundAccount(e.target.value)}
						/>
						<Button onButtonClicked={submitRefund}>환불 요청 처리</Button>
					</div>
				</Modal>
			)}
			{showReshipModal && (
				<Modal title="교환 상품 재배송 입력" onClose={() => setShowReshipModal(false)}>
					<div className="p-4 space-y-4">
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
				<Modal title="사유 변경" onClose={() => setShowReasonModal(false)}>
					<div className="p-4 space-y-4">
						<select className="w-full border p-2 rounded" value={reason} onChange={(e) => setReason(e.target.value)}>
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
				<Modal title="반품/교환 철회 처리" onClose={() => setShowWithdrawModal(false)}>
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
		</Card>
	);
}
