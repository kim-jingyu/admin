import authClient from "apis/auth";
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from "common/labels";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import Modal from "components/Modal";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState, useCallback, useMemo } from "react";
import { columns } from "./config";

const OrderListPage = () => {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [actions, setActions] = useState<any[]>([]);
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([]);

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: "모든 날짜", field: "" },
			{ label: "주문일", field: "created_at" },
		],
		[]
	);

	const memoizedSellerFilterOptions = useMemo(() => sellerFilterOptions, [sellerFilterOptions]);

	const FILTERS = useMemo(
		() => [
			{
				label: "상태",
				field: "status",
				items: [
					{ name: "모든 상태", value: "" },
					{ name: "결제 완료", value: "PAID" },
					{ name: "배송 대기", value: "PREPARING" },
					{ name: "배송 중", value: "SHIPPED" },
					{ name: "배송 완료", value: "DELIVERED" },
					{ name: "구매 확정", value: "CONFIRMED" },
					{ name: "취소 완료", value: "CANCELED" },
					{ name: "반품 완료", value: "RETURNED" },
					{ name: "교환 완료", value: "EXCHANGED" },
				],
			},
			{
				label: "판매자",
				field: "sellerId",
				items: memoizedSellerFilterOptions,
			},
		],
		[memoizedSellerFilterOptions]
	);

	// Fetch sellers
	useEffect(() => {
		const fetchSellers = async () => {
			try {
				const res = await authClient.get("/sellers");
				const sellers = res.data?.data?.items || [];
				const options = [
					{ name: "전체 판매자", value: "" },
					...sellers.map((seller: any) => ({
						name: seller.name,
						value: seller.sellerId.toString(),
					})),
				];
				console.log("[OrderListPage] Fetched sellerFilterOptions:", options);
				setSellerFilterOptions(options);
			} catch (error) {
				console.error("[OrderListPage] Failed to fetch sellers:", error);
			}
		};

		fetchSellers();
	}, []);

	// Memoize columnInfosWithTask

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);

		try {
			const res = await authClient.get(`/order-items/${row.orderItemId}/actions`);
			console.log("[OrderListPage] Fetched actions for orderItemId:", row.orderItemId, res.data.data);
			setActions(res.data.data || []);
		} catch (err) {
			console.error("[OrderListPage] Failed to fetch actions:", err);
			alert("상세 정보를 불러오는 데 실패했습니다.");
		}
	}, []);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: "task",
				label: "작업",
				visible: true,
				render: (_value: any, _field: string, row: any) => (
					<div className="flex items-center space-x-1.5">
						<IconButton paddingClassName="px-2 py-1" onButtonClicked={() => openDetailModal(row)}>
							<div className="text-xs">상세보기</div>
						</IconButton>
					</div>
				),
				align: "center" as const,
			},
			...columns,
		],
		[openDetailModal]
	);

	const getAvailableAdminActions = useCallback((status: string): string[] => {
		switch (status) {
			case "PAID":
			case "PREPARING":
				return ["취소 요청"];
			case "DELIVERED":
				return ["반품 요청", "교환 요청"];
			case "CANCEL_REQUESTED":
				return ["환불 요청", "사유 변경", "철회"];
			case "CANCELED_PENDING":
				return ["환불 완료"];
			case "RETURN_REQUESTED":
				return ["수거 요청", "철회"];
			case "RETURN_PICKUP_PENDING":
				return ["환불 요청"];
			case "RETURNED_PENDING":
				return ["환불 완료"];
			case "EXCHANGE_REQUESTED":
				return ["수거 요청", "철회"];
			case "EXCHANGE_PICKUP_PENDING":
				return ["재배송 입력"];
			default:
				return [];
		}
	}, []);

	const handleAdminAction = useCallback(
		async (action: string, orderItemId: number, status: string) => {
			try {
				const type = getActionType(status);

				switch (action) {
					case "취소 요청":
						await authClient.patch(`/order-items/cancel/request`, {
							orderItemId,
						});
						alert("취소 요청 상태로 변경되었습니다.");
						break;

					case "반품 요청":
						await authClient.patch(`/order-items/return/request`, {
							orderItemId,
						});
						alert("반품 요청 상태로 변경되었습니다.");
						break;

					case "교환 요청":
						await authClient.patch(`/order-items/exchange/request`, {
							orderItemId,
						});
						alert("교환 요청 상태로 변경되었습니다.");
						break;

					case "수거 요청":
						await authClient.patch(`/order-items/${type}/request-pickup`, {
							orderItemIds: [orderItemId],
						});
						alert("수거 요청이 처리되었습니다.");
						break;

					case "환불 요청":
						await authClient.patch(`/order-items/${type}/request-refund`, {
							orderItemIds: [orderItemId],
						});
						alert("환불 요청이 처리되었습니다.");
						break;

					case "환불 완료":
						await authClient.patch(`/order-items/${type}/refund-complete`, {
							orderItemIds: [orderItemId],
						});
						alert("환불이 완료되었습니다.");
						break;

					case "재배송 입력": {
						const trackingNumber = prompt("운송장 번호를 입력하세요:");
						const shippingCompany = prompt("택배사를 입력하세요:");
						if (!trackingNumber || !shippingCompany) return;
						await authClient.patch(`/order-items/${type}/reship`, {
							orderItemId,
							trackingNumber,
							shippingCompany,
						});
						alert("재배송 입력이 완료되었습니다.");
						break;
					}

					case "사유 변경": {
						const reason = prompt("변경할 사유 코드를 입력하세요 (예: CHANGE_OF_MIND):");
						if (!reason) return;
						await authClient.patch(`/order-items/${type}/change-reason`, {
							orderItemId,
							reason,
						});
						alert("사유가 변경되었습니다.");
						break;
					}

					case "철회": {
						const reason = prompt("철회 사유를 입력하세요:");
						if (!reason) return;
						await authClient.patch(`/order-items/${type}/withdraw`, {
							orderItemId,
							reason,
						});
						alert("철회가 완료되었습니다.");
						break;
					}
				}
				setShowDetailModal(false);
				setRefreshKey(Date.now().toString());
			} catch (err) {
				console.error("[OrderListPage] Admin action failed:", err);
				alert("처리에 실패했습니다.");
			}
		},
		[]
	);

	const renderAdminActionButtons = useCallback(
		(status: string, orderItemId: number) => {
			const actions = getAvailableAdminActions(status);
			if (actions.length === 0) {
				return null;
			}

			return (
				<div className="space-x-2 mt-4">
					{actions.map((actionName) => (
						<button
							key={actionName}
							className={`px-3 py-1 rounded text-white ${actionName === "철회" ? "bg-red-500" : actionName === "재배송 입력" ? "bg-green-500" : "bg-blue-500"
								}`}
							onClick={() => handleAdminAction(actionName, orderItemId, status)}>
							{actionName}
						</button>
					))}
				</div>
			);
		},
		[getAvailableAdminActions, handleAdminAction]
	);

	const getActionType = useCallback((status: string): "cancel" | "return" | "exchange" => {
		if (status.startsWith("CANCEL")) return "cancel";
		if (status.startsWith("RETURN")) return "return";
		if (status.startsWith("EXCHANGE")) return "exchange";
		return "cancel"; // fallback
	}, []);

	return (
		<Card>
			<div className="p-4">
				<PageTitle>전체 주문 목록</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/order-items/excel"
					excelFileName="admin-orders.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					isStickyFirstCol={true}
				/>
			</div>

			{showDetailModal && selectedDetailItem && (
				<Modal title="주문 상세 내역" onClose={() => setShowDetailModal(false)}>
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
						<p>운송장: {selectedDetailItem.trackingNumber || "-"}</p>
						<p>택배사: {selectedDetailItem.shippingCompany || "-"}</p>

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
						{renderAdminActionButtons(selectedDetailItem.status, selectedDetailItem.orderItemId)}
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default OrderListPage;