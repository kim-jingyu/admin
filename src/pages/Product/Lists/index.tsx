import React, { useCallback, useMemo, useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { isNil } from "lodash";
import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import { columns } from "./config";
import { Column } from "components/Table/Simple"; // Column 타입 임포트
import { useProductParams } from "contexts/ProductParamContext";
import { useLocation } from "react-router-dom";
import { ellipsisString } from "utils/strUtil";


const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "등록일", field: "created_at" },
];


export default function ProductLists({ disableStatusFilter = false }) {
	const additionalParams = useProductParams();
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const navigate = useNavigate();
	const location = useLocation();

	useEffect(() => {
		setRefreshKey(Date.now().toString());
	}, [location.pathname]);

	
	const fetchStatus = useCallback(async () => {
	const options = [
		{ name: "모두", value: undefined },
		{ name: "승인대기", value: "PENDING" },
		{ name: "승인거절", value: "REJECTED" },
		{ name: "판매대기", value: "WAITING_FOR_SALE" },
		{ name: "판매중", value: "ON_SALE" },
		{ name: "품절", value: "SOLD_OUT" },
		{ name: "판매중지", value: "SALE_STOPPED" },
		{ name: "판매종료", value: "SALE_ENDED" },
		{ name: "판매금지", value: "SALE_PROHIBITED" },
		{ name: "이전버전", value: "EXPIRED" }
	];
		return options;
}, []);

	const FILTERS = useMemo(() => {
		const filters = [
			{
				label: "셀러",
				field: "sellerId",
				fetchItems: async () => {
					try {
						const response = await authClient.get("/sellers");
						return [
							{ name: "모든 셀러", value: "" },
							...response.data.data.items.map((seller: any) => ({
								name: seller.name,
								value: seller.sellerId,
							})),
						];
					} catch (error) {
						console.error("Failed to fetch sellers:", error);
						return [{ name: "모든 셀러", value: "" }];
					}
				},
			},
			{
				label: "카테고리",
				field: "categoryId",
				fetchItems: async () => {
					try {
						const response = await authClient.get("/categories");
						return [
							{ name: "모든 카테고리", value: "" },
							...response.data.data.items.map((category: any) => ({
								name: category.name,
								value: category.categoryId,
							})),
						];
					} catch (error) {
						console.error("Failed to fetch categories:", error);
						return [{ name: "모든 카테고리", value: "" }];
					}
				},
			},
		];

		if (!disableStatusFilter) {
			filters.push({
				label: "상품상태",
				field: "statusList",
				fetchItems: fetchStatus,
			});
		}

		return filters;
	}, [fetchStatus, disableStatusFilter]);


	const fetchData = async (page: number, limit: number, additionalParams?: any) => {
		try {
			const response = await authClient.get(`/products`, {
				params: { page, limit, ...additionalParams },
			});
			return {
				items: response.data.data.items,
				page: response.data.data.page || page,
				total: response.data.data.total,
			};
		} catch (error) {
			console.error("[fetchData] error", error);
			return { items: [], page: 1, total: 0 };
		}
	};



	const onCreate = async (data: any) => {
		try {
			const response = await authClient.post(`/products`, data);
			toast.success("Product saved successfully");
			setRefreshKey(Date.now().toString());
			return response.data.success;
		} catch (error) {
			console.error("[onCreate] error", error);
			toast.error("Failed to save product");
			return false;
		}
	};

	const onEdit = async (data: any) => {
		try {
			if (isNil(data.productId)) throw new Error("productId is required");
			if (isNil(data.price)) throw new Error("price is required");
			if (isNil(data.stockQuantity)) throw new Error("stockQuantity is required");

			const updatedData = {
				...data,
				price: Number(data.price),
				stockQuantity: Number(data.stockQuantity),
			};

			const response = await authClient.put(`/products/${data.productId}`, updatedData);
			toast.success("Product updated successfully");
			setRefreshKey(Date.now().toString());
			return response.data.success;
		} catch (error) {
			console.error("[onEdit] error", error);
			toast.error("Failed to update product");
			return false;
		}
	};

	const onDelete = async (data: any) => {
		if (!window.confirm("Are you sure to delete this product?")) return false;

		try {
			const response = await authClient.delete(`/products/${data.productId}`);
			toast.success("Product deleted successfully");
			setRefreshKey(Date.now().toString());
			return response.data.success;
		} catch (error) {
			console.error("[onDelete] error", error);
			toast.error("Failed to delete product");
			return false;
		}
	};



	const columnInfosWithTask: Column[] = [
	// /all-version 경로가 아닐 때만 작업 컬럼 추가
	...(!location.pathname.includes('/all-version') 
		? [{
			field: "task",
			label: "작업",
			visible: true,
			render: (_value: any, _field: string, row: any) => (
			<IconButton paddingClassName="px-2 py-1" 
				onButtonClicked={() => navigate(`${URI.PRODUCT_TRANSLATION_EDITOR}/${row.productId}`)}>
				<div className="text-xs">상품번역</div>
			</IconButton>
			),
			align: "center" as const,
		}]
		: []),
	...columns.map((info) => {
		if (info.field === "name") {

			return {
				...info,
				render: (value: any, field: string, row: any) => (
					<div 
						className="cursor-pointer hover:text-blue-600" 
						onClick={() => window.open(`${process.env.REACT_APP_STORE_DOMAIN}/products/${row.productId}`, '_blank')}
					>
						{ellipsisString(row.name, 14)}
					</div>
				),
			};
		}
		return info;
	}),
	];


	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품목록</PageTitle>
				<GeneralTaskList
					key={location.pathname}
					additionalParams={additionalParams}
					columns={columnInfosWithTask}
					fetchDataUrl="/products"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/products/export"
					excelFileName="products.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}>
				</GeneralTaskList>
			</div>
		</Card>
	);
}
