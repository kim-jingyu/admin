import Card from "components/Card";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState, useMemo } from "react";
import { columns } from "./config";
import authClient from "apis/auth";

const OrderConfirmedPage = () => {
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

	return (
		<Card>
			<div className="p-4">
				<PageTitle>구매확정 내역</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/order-items?status=CONFIRMED"
					filters={FILTERS}
					excelDownloadUrl="/order-items/excel?status=CONFIRMED"
					excelFileName="shipping-completed.xlsx"
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					windowSize={20}
					isStickyFirstCol={false}
				/>
			</div>
		</Card>
	);
};

export default OrderConfirmedPage;