import React, { useState, useCallback, useMemo, useEffect } from "react";
import authClient from "apis/auth";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import IconButton from "components/Form/Button/Icon";
import Modal from "components/Modal";
import Button from "components/Form/Button";
import Checkbox from "components/Form/Checkbox";
import { columns } from "./config";
import { ShippingCompany, ShippingCompanyType} from "../../../common/constant";
import {toast} from "react-toastify";
import axios, { AxiosError } from "axios";
import {commonClient} from "../../../apis/common";
import Input from "../../../components/Form/Input";
import SpinnerMedium from "components/Spinner/Medium";
import { randomString } from "utils/math";
import { useSearchParams } from "react-router-dom";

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

const DeliveryManagementPage = () => {
	const [searchParams] = useSearchParams();
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [selectedItem, setSelectedItem] = useState<any | null>(null);
	const [showModal, setShowModal] = useState(false);
	const [trackingNumber, setTrackingNumber] = useState("");
	const [shippingCompanyType, setShippingCompanyType] = useState<ShippingCompanyType>(ShippingCompanyType.TRACXLOGIS);
	const [shippingCompany, setShippingCompany] = useState<ShippingCompany>(ShippingCompany.JP_POST);
	const [shippingHistories, setShippingHistories] = useState<ShippingHistory[]>([]);
	const [showHistoryModal, setShowHistoryModal] = useState<boolean>();
	const [downloadShippingCompanyType, setDownloadShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);
	const [showUpdateShipmentModal, setShowUpdateShipmentModal] = useState(false);
	
	// 체크박스 선택 관련 state
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [isReversing, setIsReversing] = useState(false);

	// URL에서 필터 상태 추적
	const currentFilterStatus = useMemo(() => {
		return searchParams.get('status') || '';
	}, [searchParams]);

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: "모든 날짜", field: "" },
			{ label: "주문일", field: "created_at" },
		],
		[]
	);

	const FILTERS = useMemo(
		() => [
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
		],
		[]
	);

	const openEditModal = useCallback((row: any) => {
		setSelectedItem(row);
		setTrackingNumber(row.trackingNumber || "");
		setShippingCompany(row.shippingCompany || "");
		setShippingCompanyType(row.shippingCompanyType || ShippingCompanyType.TRACXLOGIS);
		setShowModal(true);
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
				field: "check",
				label: "선택",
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
				field: "작업",
				label: "작업",
				visible: true,
				align: "center" as const,
				render: (_value: any, _field: string, row: any) => (
					<IconButton onButtonClicked={() => openEditModal(row)}>
						<div className="text-xs">상세 관리</div>
					</IconButton>
				),
			},
			...columns,
		],
		[selectedIds, onCheckboxChanged, openEditModal]
	);

	const submitTrackingUpdate = useCallback(async () => {
		try {
			await authClient.patch(`/order-items/delivery/tracking`, {
				orderItemId: selectedItem.orderItemId,
				trackingNumber,
				shippingCompany,
				shippingCompanyType,
			});
			console.log("[DeliveryManagementPage] Tracking updated for orderItemId:", selectedItem.orderItemId);
			alert("송장 정보가 수정되었습니다.");
			setRefreshKey(Date.now().toString());
		} catch (err) {
			console.error("[DeliveryManagementPage] Failed to update tracking:", err);
			alert("송장 수정 실패");
		}
	}, [selectedItem, trackingNumber, shippingCompany, shippingCompanyType]);

	const forceChangeStatus = useCallback(
		async (toStatus: "SHIPPED" | "DELIVERED") => {
			if (!window.confirm(`${toStatus} 상태로 강제 변경하시겠습니까?`)) return;
			try {
				await authClient.patch(`/order-items/delivery/force-status`, {
					orderItemId: selectedItem.orderItemId,
					status: toStatus,
				});
				console.log("[DeliveryManagementPage] Status changed to", toStatus, "for orderItemId:", selectedItem.orderItemId);
				alert("배송 상태가 변경되었습니다.");
				setShowModal(false);
				setRefreshKey(Date.now().toString());
			} catch (err) {
				console.error("[DeliveryManagementPage] Failed to change status:", err);
				alert("상태 변경 실패");
			}
		},
		[selectedItem]
	);

	const toggleHoldConfirm = useCallback(
		async (hold: boolean) => {
			try {
				await authClient.patch(`/order-items/delivery/purchase-hold`, {
					orderItemId: selectedItem.orderItemId,
					hold,
				});
				console.log(
					"[DeliveryManagementPage] Purchase hold",
					hold ? "enabled" : "disabled",
					"for orderItemId:",
					selectedItem.orderItemId
				);
				alert(hold ? "구매확정 보류 처리됨" : "구매확정 보류 해제됨");
				setShowModal(false);
				setRefreshKey(Date.now().toString());
			} catch (err) {
				console.error("[DeliveryManagementPage] Failed to toggle hold:", err);
				alert("처리 실패");
			}
		},
		[selectedItem]
	);

	const requestManualReturn = useCallback(async () => {
		try {
			await authClient.patch(`/order-items/return/request`, {
				orderItemId: selectedItem.orderItemId,
			});
			console.log("[DeliveryManagementPage] Manual return requested for orderItemId:", selectedItem.orderItemId);
			alert("반품 요청 상태로 변경되었습니다.");
			setShowModal(false);
			setRefreshKey(Date.now().toString());
		} catch (err) {
			console.error("[DeliveryManagementPage] Failed to request manual return:", err);
			alert("반품 요청 실패");
		}
	}, [selectedItem]);

	const retrieveShippingHistory = async () => {
		try {
			const response = await authClient.get(`/shipping/${selectedItem.orderItemId}`);
			const data = response.data.data;
			if (response.status === 200) {
				setShippingHistories(data);
				setShowHistoryModal(true);
				setRefreshKey(Date.now().toString());
			}
		} catch (err) {
			console.error("[DeliveryManagementPage] Failed to get shipping status history:", err);
			toast.error(err.response.data.message);
		}
	}

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		
		if (downloadShippingCompanyType) {
			params.set("shippingCompanyType", downloadShippingCompanyType);
		}
		
		return `/order-items/delivery/excel?${params.toString()}`;
	}, [downloadShippingCompanyType]);

	const handleRollbackToPreparing = useCallback(async () => {
		if (selectedIds.length === 0) {
			toast.warning('선택된 주문이 없습니다.');
			return;
		}
		if (isReversing) return;
		setIsReversing(true);

		try {
			await authClient.patch('/order-items/rollback-to-preparing', { orderItemIds: selectedIds }, { timeout: 60000 });
			console.log('[DeliveryManagementPage] Rolled back to preparing for orderItemIds:', selectedIds);
			toast.success('상품 준비 중으로 변경되었습니다.');
			setRefreshKey(randomString());
		} catch (error: any) {
			console.error('[DeliveryManagementPage] handleRollbackToPreparing error:', error);
			toast.error(error?.response?.data?.message || '상품 준비 중으로 변경 실패');
		} finally {
			setIsReversing(false);
		}
	}, [selectedIds, isReversing]);

	const confirmOrder = async (selectedItem: any) => {
		try {
			const response = await authClient.patch('/order-items/confirm', {
				userId: selectedItem.order.user.userId, 
				updateConfirmHoldDto: { orderItemIds: [selectedItem.orderItemId], confirmHold: false },
			});

			if (response.status === 200) {
				toast.info('구매 확정이 완료되었습니다.');
				setShowModal(false);
				setRefreshKey(Date.now().toString());
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(error.response.data.message);
			}
		}
	}

    const openUpdateShipmentModal = () => {
        setShowUpdateShipmentModal(true);
        setShowModal(false);
    };

    const updateShipmentInfo = async () => {
        try {
            await authClient.put(`/order-items/${selectedItem.orderItemId}/shipment-info`, {
                recipientName: selectedItem.recipientName,
                recipientHuriName: selectedItem.recipientHuriName,
                recipientPhone: selectedItem.recipientPhone,
                shippingAddressZipCode: selectedItem.shippingAddressZipCode,
                shippingAddress: selectedItem.shippingAddress,
                shippingAddressDetail: selectedItem.shippingAddressDetail,
            });
            toast.info("배송 정보가 수정되었습니다.");
            setRefreshKey(Date.now().toString());
            setShowUpdateShipmentModal(false);
        } catch (err) {
            console.error("[DeliveryManagementPage] Failed to update shipment info:", err);
            toast.error("배송 정보 수정 실패");
        }
    }

	return (
		<Card>
			<div className="p-4">
				<PageTitle>배송/배송완료 관리</PageTitle>
				<p className="text-sm text-gray-500 mb-4">
					※ 배송 및 완료 상태 주문에 대해 송장 수정, 상태 강제 변경, 보류 처리 등을 수행할 수 있습니다.
				</p>

				{currentFilterStatus === 'SHIPPED' && (
					<div className="flex gap-2 mb-4">
						<button
							className="bg-orange-500 text-white px-4 py-2 rounded disabled:opacity-50"
							onClick={handleRollbackToPreparing}
							disabled={isReversing || selectedIds.length === 0}
						>
							{isReversing ? <SpinnerMedium /> : '상품 준비 중으로 변경하기'}
						</button>
					</div>
				)}

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items/delivery"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl={downloadUrl}
					excelFileName="delivery-management.xlsx"
					randomKeyExternal={refreshKey}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
					customFetchData={(items: any[]) => {
						const ids = items.map((item) => item.orderItemId);
						setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));
						return items;
					}}
				/>
			</div>

			{showModal && selectedItem && (
				<Modal title="배송 상세 관리" onClose={() => setShowModal(false)}>
					<div className="p-4 space-y-4">
						<div>주문번호: {selectedItem.order?.orderId}</div>
						<div>상품명: {selectedItem.product?.name}</div>
						<div className="space-y-2">
							{["SHIPPED"].includes(selectedItem.status) && (
								<div>
									<div>
										<label>택배사 유형</label>
										<select
											className="w-full border p-2 rounded"
											value={shippingCompanyType}
											onChange={(e) => setShippingCompanyType(e.target.value as ShippingCompanyType)}
										>
											{Object.values(ShippingCompanyType).map((c) => (
												<option key={c} value={c}>
													{c}
												</option>
											))}
										</select>
									</div>
									<div>
										<label>택배사</label>
										<select
											className="w-full border p-2 rounded"
											value={shippingCompany}
											onChange={(e) => setShippingCompany(e.target.value as ShippingCompany)}
										>
											{Object.values(ShippingCompany).map((c) => (
												<option key={c} value={c}>
													{c}
												</option>
											))}
										</select>
									</div>
								</div>
							)}
							{["SHIPPED"].includes(selectedItem.status) && (
								<div>
									<label>운송장 번호</label>
									<input
										type="text"
										className="w-full border p-2 rounded"
										value={trackingNumber}
										onChange={(e) => setTrackingNumber(e.target.value)}
										placeholder="운송장 번호 입력"
									/>
								</div>
							)}
						</div>
						<div className="flex flex-wrap gap-2">
							{["SHIPPED", "DELIVERED"].includes(selectedItem.status) && (
								<Button onButtonClicked={retrieveShippingHistory}>배송 내역 조회</Button>
							)}
							{["SHIPPED"].includes(selectedItem.status) && (
								<Button onButtonClicked={submitTrackingUpdate}>송장 수정</Button>
							)}
							{["SHIPPED"].includes(selectedItem.status) && (
								<Button onButtonClicked={() => forceChangeStatus("DELIVERED")}>배송완료로 강제 변경</Button>
							)}
							{["DELIVERED"].includes(selectedItem.status) && (
								<>
									<Button onButtonClicked={() => toggleHoldConfirm(true)}>구매확정 보류 처리</Button>
									<Button onButtonClicked={() => toggleHoldConfirm(false)}>구매확정 보류 해제</Button>
									<Button onButtonClicked={() => confirmOrder(selectedItem)}>구매확정</Button>
								</>
							)}
							{["DELIVERED"].includes(selectedItem.status) && (
								<Button onButtonClicked={requestManualReturn}>반품 요청 처리</Button>
							)}
                            <Button onButtonClicked={() => openUpdateShipmentModal()}>배송 정보 수정</Button>
						</div>
					</div>
				</Modal>
			)}
			{showHistoryModal && (
				<Modal title="배송 내역 조회" onClose={() => setShowHistoryModal(false)}>
					<div className="p-4 space-y-2 max-h-[400px] overflow-y-auto text-sm text-gray-700">
						{shippingHistories.length === 0 ? (
							<div>배송 내역이 없습니다.</div>
						) : (
							shippingHistories.map((history, index) => (
								<div key={index} className="p-2 border rounded bg-gray-50">
									<div><strong>배송 상태:</strong> {history.statusDesc} ({history.statusCode})</div>
									<div><strong>배송 일자:</strong> {new Date(history.statusDate).toLocaleString()}</div>
									<div><strong>택배사:</strong> {history.deliveryCompanyName} ({history.deliveryCompanyCode})</div>
									<div><strong>운송장 번호:</strong> {history.trackingNumber}</div>
									<div><strong>참조 주문번호:</strong> {history.refOrderNo}</div>
								</div>
							))
						)}
					</div>
				</Modal>
			)}
			{showDownloadModal && (
				<Modal title="택배사 유형 입력" onClose={() => setShowDownloadModal(false)}>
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
							<option key={type} value={type}>
							{type}
							</option>
						))}
						</select>
					</label>
					<button
						className="mt-2 px-4 py-2 bg-blue-600 text-white rounded"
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
            {showUpdateShipmentModal && selectedItem && (
                <Modal title="배송 정보 수정" onClose={() => setShowUpdateShipmentModal(false)}>
                    <div className="p-4 space-y-4">
                        <Input
                            label="수취인 이름(한자)"
                            value={selectedItem.recipientName || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, recipientName: value }))}
                        />
                        <Input
                            label="수취인 이름(후리가나)"
                            value={selectedItem.recipientHuriName || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, recipientHuriName: value }))}
                        />
                        <Input
                            label="수취인 연락처"
                            value={selectedItem.recipientPhone || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, recipientPhone: value }))}
                        />
                        <Input
                            label="수취인 우편번호"
                            value={selectedItem.shippingAddressZipCode || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, shippingAddressZipCode: value }))}
                        />
                        <Input
                            label="수취인 주소"
                            value={selectedItem.shippingAddress || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, shippingAddress: value }))}
                        />
                        <Input
                            label="수취인 상세주소"
                            value={selectedItem.shippingAddressDetail || ""}
                            onChange={(value) => setSelectedItem((prev) => ({ ...prev, shippingAddressDetail: value }))}
                        />
                        <div className="flex flex-wrap gap-2">
                            <Button onButtonClicked={() => updateShipmentInfo()}>수정</Button>
                        </div>
                    </div>
                </Modal>
            )}
		</Card>
	);
};

export default DeliveryManagementPage;