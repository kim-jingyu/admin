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

	const FILTERS = useMemo(() => {
		const sellerOptions = [
			{ name: "선택사항없음", value: "" },
			...sellerInfos.map((seller) => ({
				name: seller.name,
				value: seller.sellerId,
			})),
		];

		return [
			{
				label: "판매자",
				field: "sellerId",
				items: sellerOptions,
				onChange: (value: string) => handleFilterChange({ sellerId: value }),
				value: additionalParams.sellerId ?? "",
			},
			{
				label: "연/월",
				field: "yearMonth",
				type: "yearMonth",
				placeholder: "연-월 선택 (예: 2025-05)",
				value: additionalParams.yearMonth ?? "",
				onChange: (value: string) => handleFilterChange({ yearMonth: value }),
			},
		];
	}, [sellerInfos, additionalParams, handleFilterChange]);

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
				<PageTitle>월별 정산 목록</PageTitle>
				<GeneralTaskList
					columns={settlementColumns}
					fetchDataUrl="/settlements"
					filters={FILTERS}
					excelDownloadUrl="/settlements/export"
					excelFileName="settlements-list.xlsx"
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
