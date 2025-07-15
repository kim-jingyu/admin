import Card from "components/Card";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState, useMemo } from "react";
import { columns } from "./config";
import authClient from "apis/auth";
import { ShippingCompanyType } from "common/constant";
import Modal from "components/Modal";

const OrderConfirmedPage = () => {
	const [shippingCompanyType, setShippingCompanyType] = useState(ShippingCompanyType.TRACXLOGIS);
	const [showDownloadModal, setShowDownloadModal] = useState(false);
	const [triggerDownload, setTriggerDownload] = useState(false);

	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([
		{ name: "전체 판매자", value: "" },
	]);

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: "모든 날짜", field: "" },
			{ label: "주문일", field: "created_at" },
			{ label: "구매확정일", field: "confirmed_at" },
		],
		[]
	);

	const memoizedSellerFilterOptions = useMemo(() => sellerFilterOptions, [sellerFilterOptions]);

	const FILTERS = useMemo(
		() => [
			{
				label: "판매자",
				field: "sellerId",
				items: memoizedSellerFilterOptions,
			},
		],
		[memoizedSellerFilterOptions]
	);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: "confirmedAt",
				label: "구매확정일",
				visible: true,
				render: (value: any) => formatDateTime(value) || "",
			},
			...columns,
		],
		[]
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
				console.log("[OrderConfirmedPage] Fetched sellerFilterOptions:", options);
				setSellerFilterOptions(options);
			} catch (error) {
				console.error("[OrderConfirmedPage] Failed to fetch sellers:", error);
			}
		};

		fetchSellers();
	}, []);

	const downloadUrl = useMemo(() => {
			const params = new URLSearchParams();
			params.set("status", 'CONFIRMED');
			if (shippingCompanyType) {
				params.set("shippingCompanyType", shippingCompanyType);
			}
			return `/order-items/excel?${params.toString()}`;
		}, [shippingCompanyType])

	return (
		<Card>
			<div className="p-4">
				<PageTitle>구매확정 내역</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items?status=CONFIRMED"
					filters={FILTERS}
					excelDownloadUrl={downloadUrl}
					excelFileName="order-confirmed.xlsx"
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					windowSize={20}
					isStickyFirstCol={false}
					openDownloadModal={() => setShowDownloadModal(true)}
					triggerDownload={triggerDownload}
					onDownloadHandled={() => setTriggerDownload(false)}
				/>
			</div>
			{showDownloadModal && (
				<Modal title="택배사 유형 입력" onClose={() => setShowDownloadModal(false)}>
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
							<option key={type} value={type}>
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
};

export default OrderConfirmedPage;