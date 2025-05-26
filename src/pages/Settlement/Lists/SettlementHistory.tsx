import { AdminClient } from "apis/admin";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { settlementColumns } from "./config";
import GeneralTaskList from "containers/Task/GeneralTaskList";

interface FilterParams {
	sellerId?: number;
	yearMonth?: string;
	page: number;
	limit: number;
}

const SettlementHistory = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);

	const FILTERS = useMemo(
		() => [
			{
				label: "판매자",
				field: "sellerId",
				items: [
					{ name: "선택사항없음", value: "" },
					...sellerInfos.map((seller: any) => ({
						name: seller.name,
						value: seller.sellerId,
					})),
				],
				onChange: (value: string) => handleFilterChange({ sellerId: value }),
				value: additionalParams.sellerId ?? "",
			},
			{
				label: "정산월",
				field: "yearMonth",
				type: "yearMonth",
				placeholder: "연-월 선택 (예: 2025-05)",
				value: additionalParams.yearMonth ?? "",
				onChange: (value: string) => handleFilterChange({ yearMonth: value }),
			},
		],
		[handleFilterChange],
	);

	useEffect(() => {
		AdminClient.getSellerInfos()
			.then((infos) => {
				setSellerInfos(infos);
			})
			.catch((error) => {
				console.error("[getSellerInfos] error", error);
				toast.error("판매자 정보를 불러오는데 실패했습니다.");
			});
	}, []);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>월별 정산 이력</PageTitle>
				<GeneralTaskList
					columns={settlementColumns}
					fetchDataUrl="/payments"
					filters={FILTERS}
					excelDownloadUrl="/payments/export"
					excelFileName="payments.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					additionalParams={additionalParams}
					showSearchInput={false}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default SettlementHistory;
