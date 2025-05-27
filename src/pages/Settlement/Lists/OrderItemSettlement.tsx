import { AdminClient } from "apis/admin";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { orderItemSettlementColumns, settlementColumns } from "./config";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import authClient from "apis/auth";

interface FilterParams {
	sellerId?: number;
	productId?: number;

	page: number;
	limit: number;
}

const OrderItemSettlement = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const [categoryInfos, setCategoryInfos] = useState([]);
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

		authClient
			.get("/categories/root")
			.then((response) => {
				setCategoryInfos(response.data.data.items);
			})
			.catch((error) => {
				console.error("Failed to fetch categories:", error);
				toast.error("카테고리 정보를 불러오는데 실패했습니다.");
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
		const categoryOptions = [
			{ name: "모든 카테고리", value: "" },
			...categoryInfos.map((category: any) => ({
				name: category.name,
				value: category.categoryId,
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
				label: "카테고리",
				field: "categoryId",
				items: categoryOptions,
				onChange: (value: string) => handleFilterChange({ categoryId: value }),
				value: additionalParams.categoryId ?? "",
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
	}, [sellerInfos, categoryInfos, additionalParams, handleFilterChange]);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품 정산 목록</PageTitle>
				<p className="text-sm text-gray-500">(상품명 or 주문번호로 검색할 수 있습니다.)</p>
				<GeneralTaskList
					columns={orderItemSettlementColumns}
					fetchDataUrl="/order-item-settlements"
					filters={FILTERS}
					excelDownloadUrl="/order-item-settlements/export"
					excelFileName="order-item-settlements-list.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					additionalParams={additionalParams}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default OrderItemSettlement;
