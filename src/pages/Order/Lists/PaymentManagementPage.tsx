import React, { useState, useCallback, useMemo } from "react";
import authClient from "apis/auth";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import { columns, paymentColumns } from "./config";

const PaymentManagementPage = () => {
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});

	const RANGE_PICKER_OPTIONS = useMemo(
		() => [
			{ label: "모든 날짜", field: "" },
			{ label: "주문일", field: "created_at" },
		],
		[],
	);

	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);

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
				onChange: (value: string) => handleFilterChange({ paymentMethod: value }),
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
				onChange: (value: string) => handleFilterChange({ status: value }),
			},
		],
		[handleFilterChange],
	);

	const columnInfosWithTask = [...paymentColumns];

	return (
		<Card>
			<div className="p-4">
				<PageTitle>결제 목록</PageTitle>
				<p className="text-sm text-gray-500">(주문 번호, 결제자, 결제자 연락처를 기준으로 검색할 수 있습니다.)</p>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/payments"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/payments/export"
					excelFileName="payments.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					additionalParams={additionalParams}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default PaymentManagementPage;
