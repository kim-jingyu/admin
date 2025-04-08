import Card from "components/Card";
import { formatDateTime } from "components/Table/Simple/presets";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import React, { useEffect, useState } from "react";
import { columns } from "./config";
import authClient from "apis/auth";

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "주문일", field: "created_at" },
	{ label: "구매확정일", field: "confirmed_at" },
];

export default function OrderConfirmedPage() {
	const [sellerFilterOptions, setSellerFilterOptions] = useState<{ name: string; value: string }[]>([]);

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

	const FILTERS = [
		{
			label: "판매자",
			field: "sellerId",
			items: sellerFilterOptions,
		},
	];
	const columnInfosWithTask = [
		{
			field: "confirmedAt",
			label: "구매확정일",
			visible: true,
			render: (value) => formatDateTime(value) || "",
		},
		...columns,
	];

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
					isStickyFirstCol={false}></GeneralTaskList>
			</div>
		</Card>
	);
}
