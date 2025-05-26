import React, { useState, useCallback, useMemo } from "react";
import authClient from "apis/auth";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import { columns, paymentColumns } from "./config";

const PaymentManagementPage = () => {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: "모든 날짜", field: "" },
			{ label: "주문일", field: "created_at" },
		],
		[],
	);

	const FILTERS = useMemo(
		() => [
			{
				label: "결제방법",
				field: "paymentMethod",
				items: [
					{ name: "전체", value: "" },
					{ name: "신용카드", value: "CREDIT_CARD" },
					{ name: "계좌이체", value: "BANK_TRANSFER" },
					{ name: "페이팔", value: "PAYPAL" },
					{ name: "구글 페이", value: "GOOGLE_PAY" },
					{ name: "애플 페이", value: "APPLE_PAY" },
					{ name: "일본 PayPay", value: "PAYPAY" },
					{ name: "카카오 페이", value: "KAKAO_PAY" },
				],
			},
			{
				label: "상태",
				field: "status",
				items: [
					{ name: "전체", value: "" },
					{ name: "결제 대기", value: "PENDING" },
					{ name: "결제 완료", value: "COMPLETED" },
					{ name: "결제 실패", value: "FAILED" },
					{ name: "결제 취소", value: "CANCELED" },
				],
			},
		],
		[],
	);

	const columnInfosWithTask = [...paymentColumns];

	return (
		<Card>
			<div className="p-4">
				<PageTitle>결제 목록</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/payments"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/order-items/delivery/excel"
					excelFileName="payment-list.xlsx"
					randomKeyExternal={refreshKey}
				/>
			</div>
		</Card>
	);
};

export default PaymentManagementPage;
