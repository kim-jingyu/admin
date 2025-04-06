import authClient from "apis/auth";
import { getOrderActionReasonLabel, getOrderActionStatusLabel } from "common/labels";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import Modal from "components/Modal";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState } from "react";
import { columns } from "./config";

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "주문일", field: "created_at" },
];

export default function OrderListPage() {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [actions, setActions] = useState<any[]>([]);

	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([]);

	const FILTERS = [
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
				{ name: "취소", value: "CANCELED" },
				{ name: "반품", value: "RETURNED" },
				{ name: "교환", value: "EXCHANGED" },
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

				const options = [
					{ name: "전체 판매자", value: "" },
					...sellers.map((seller: any) => ({
						name: seller.name,
						value: seller.sellerId.toString(),
					})),
				];

				setSellerFilterOptions(options);
			} catch (error) {
				console.error("판매자 목록 불러오기 실패", error);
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

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (_value, _field: string, row: any) => (
				<div className="flex items-center space-x-1.5">
					<IconButton paddingClassName="px-2 py-1" onButtonClicked={() => openDetailModal(row)}>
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
					</div>
				</Modal>
			)}
		</Card>
	);
}
