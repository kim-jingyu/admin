import React from "react";
import ReturnExchangeBasePage from "./ReturnExchangeBasePage";

export default function ExchangeManagementPage() {
	return (
		<ReturnExchangeBasePage
			actionType="exchange"
			title="교환 관리"
			description="※ 교환 요청 및 재배송 처리를 관리합니다."
			fetchDataUrl="/order-items/exchange"
			excelDownloadUrl="/order-items/exchange/excel"
			statusFilterItems={[
				{ name: "전체", value: "" },
				{ name: "교환 접수", value: "EXCHANGE_REQUESTED" },
				{ name: "교환 수거요청중", value: "EXCHANGE_PICKUP_PENDING" },
				{ name: "교환 완료", value: "EXCHANGED" },
			]}
			showPickup={true}
			showRefund={false}
			showReship={true}
		/>
	);
}
