import React from "react";
import ReturnExchangeBasePage from "./ReturnExchangeBasePage";

export default function ReturnManagementPage() {
	return (
        <ReturnExchangeBasePage
            actionType="return"
			title="반품 관리"
			description="※ 반품 요청 및 환불 처리를 관리합니다."
			fetchDataUrl="/order-items/return"
			excelDownloadUrl="/order-items/return/excel"
			statusFilterItems={[
				{ name: "전체", value: "" },
				{ name: "반품 접수", value: "RETURN_REQUESTED" },
				{ name: "반품 수거요청중", value: "RETURN_PICKUP_PENDING" },
				{ name: "환불 요청중", value: "RETURNED_PENDING" },
				{ name: "반품 완료", value: "RETURNED" },
			]}
			showPickup={true}
			showRefund={true}
			showReship={false}
		/>
	);
}
