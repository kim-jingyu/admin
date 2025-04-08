import React, { useState, useEffect } from "react";
import authClient from "apis/auth";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import IconButton from "components/Form/Button/Icon";
import Modal from "components/Modal";
import { formatDateTime } from "components/Table/Simple/presets";
import Button from "components/Form/Button";
import { columns } from "./config";

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "주문일", field: "created_at" },
];

export default function DeliveryManagementPage() {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [selectedItem, setSelectedItem] = useState<any | null>(null);
	const [showModal, setShowModal] = useState(false);
	const [trackingNumber, setTrackingNumber] = useState("");
	const [shippingCompany, setShippingCompany] = useState("");

	const FILTERS = [
		{
			label: "상태",
			field: "status",
			items: [
				{ name: "전체", value: "" },
				{ name: "배송 중", value: "SHIPPED" },
				{ name: "배송 완료", value: "DELIVERED" },
				{ name: "배송 실패", value: "DELIVERY_FAILED" },
			],
		},
	];

	const openEditModal = (row: any) => {
		setSelectedItem(row);
		setTrackingNumber(row.trackingNumber || "");
		setShippingCompany(row.shippingCompany || "");
		setShowModal(true);
	};

	const submitTrackingUpdate = async () => {
		try {
			await authClient.patch(`/order-items/delivery/tracking`, {
				orderItemId: selectedItem.orderItemId,
				trackingNumber,
				shippingCompany,
			});
			alert("송장 정보가 수정되었습니다.");
			setShowModal(false);
			setRefreshKey(Date.now().toString());
		} catch (err) {
			alert("송장 수정 실패");
		}
	};

	const forceChangeStatus = async (toStatus: "SHIPPED" | "DELIVERED") => {
		if (!window.confirm(`${toStatus} 상태로 강제 변경하시겠습니까?`)) return;
		try {
			await authClient.patch(`/order-items/delivery/force-status`, {
				orderItemId: selectedItem.orderItemId,
				status: toStatus,
			});
			alert("배송 상태가 변경되었습니다.");
			setShowModal(false);
			setRefreshKey(Date.now().toString());
		} catch {
			alert("상태 변경 실패");
		}
	};

	const toggleHoldConfirm = async (hold: boolean) => {
		try {
			await authClient.patch(`/order-items/delivery/purchase-hold`, {
				orderItemId: selectedItem.orderItemId,
				hold,
			});
			alert(hold ? "구매확정 보류 처리됨" : "구매확정 보류 해제됨");
			setShowModal(false);
			setRefreshKey(Date.now().toString());
		} catch {
			alert("처리 실패");
		}
	};

	const requestManualReturn = async () => {
		try {
			await authClient.patch(`/order-items/return/request`, {
				orderItemId: selectedItem.orderItemId,
			});
			alert("반품 요청 상태로 변경되었습니다.");
			setShowModal(false);
			setRefreshKey(Date.now().toString());
		} catch {
			alert("반품 요청 실패");
		}
	};

	const columnInfosWithTask = [
		{
			field: "작업",
			label: "작업",
			visible: true,
			align: "center" as const,
			render: (_value, _field: string, row: any) => (
				<IconButton onButtonClicked={() => openEditModal(row)}>
					<div className="text-xs">상세 관리</div>
				</IconButton>
			),
		},
		...columns,
	];

	return (
		<Card>
			<div className="p-4">
				<PageTitle>배송/배송완료 관리</PageTitle>
				<p className="text-sm text-gray-500 mb-4">※ 배송 및 완료 상태 주문에 대해 송장 수정, 상태 강제 변경, 보류 처리 등을 수행할 수 있습니다.</p>

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items/delivery"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/order-items/delivery/excel"
					excelFileName="delivery-management.xlsx"
					randomKeyExternal={refreshKey}
				/>
			</div>

			{showModal && selectedItem && (
				<Modal title="배송 상세 관리" onClose={() => setShowModal(false)}>
					<div className="p-4 space-y-4">
						<div>주문번호: {selectedItem.order?.orderId}</div>
						<div>상품명: {selectedItem.product?.name}</div>
						<div className="space-y-2">
							{["SHIPPED"].includes(selectedItem.status) && (
								<input
									className="w-full border p-2 rounded"
									value={trackingNumber}
									onChange={(e) => setTrackingNumber(e.target.value)}
									placeholder="운송장 번호"
								/>
							)}

							{["SHIPPED"].includes(selectedItem.status) && (
								<input
									className="w-full border p-2 rounded"
									value={shippingCompany}
									onChange={(e) => setShippingCompany(e.target.value)}
									placeholder="택배사"
								/>
							)}
							{["SHIPPED"].includes(selectedItem.status) && <Button onButtonClicked={submitTrackingUpdate}>송장 수정</Button>}
							{/* {selectedItem.status === "DELIVERED" && <Button onButtonClicked={() => forceChangeStatus("SHIPPED")}>배송중으로 강제 변경</Button>} */}
							{selectedItem.status === "SHIPPED" && <Button onButtonClicked={() => forceChangeStatus("DELIVERED")}>배송완료로 강제 변경</Button>}
							{["DELIVERED"].includes(selectedItem.status) && (
								<>
									<Button onButtonClicked={() => toggleHoldConfirm(true)}>구매확정 보류 처리</Button>
									<Button onButtonClicked={() => toggleHoldConfirm(false)}>구매확정 보류 해제</Button>
								</>
							)}
							{selectedItem.status === "DELIVERED" && <Button onButtonClicked={requestManualReturn}>반품 요청 처리</Button>}
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
}
