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
import Modal from "components/Modal";

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "등록일", field: "created_at" },
];

export default function ProductLists({ disableStatusFilter = false }) {
	const additionalParams = useProductParams();
	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const location = useLocation();
	const navigate = useNavigate();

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
			{ name: "이전버전", value: "EXPIRED" },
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

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);
		try {
			const res = await authClient.get(`/product-attributes/products/${row.productId}`);
			const parsed = parseOptions(res.data.data);
			setSelectedDetailItem({
				productId: row.productId,
				attributes: parsed,
			});
		} catch (err) {
			console.error("[OrderListPage] Failed to fetch actions:", err);
			alert("상세 정보를 불러오는 데 실패했습니다.");
		}
	}, []);

	const columnInfosWithTask: Column[] = [
		...(!location.pathname.includes("/all-version")
			? [
					{
						field: "task",
						label: "작업",
						visible: true,
						render: (_value: any, _field: string, row: any) => (
							<IconButton
								paddingClassName="px-2 py-1"
								onButtonClicked={() =>
									navigate(`${URI.PRODUCT_TRANSLATION_EDITOR}/${row.productId}`, {
										state: {
											from: location.pathname.includes("/approval") ? "approval" : "lists",
										},
									})
								}
							>
								<div className="text-xs">상품번역</div>
							</IconButton>
						),
						align: "center" as const,
					},
			  ]
			: []),
		...(location.pathname.includes("/lists")
			? [
					{
						field: "options",
						label: "상품상세",
						visible: true,
						render: (_value: any, _field: string, row: any) => (
							<IconButton paddingClassName="px-2 py-1" onButtonClicked={() => openDetailModal(row)}>
								<div className="text-xs">옵션상세</div>
							</IconButton>
						),
						align: "center" as const,
					},
			  ]
			: []),
		...columns.map((info) => {
			if (info.field === "name") {
				return {
					...info,
					render: (value: any, field: string, row: any) => (
						<div
							className="cursor-pointer hover:text-blue-600"
							onClick={() => window.open(`${process.env.REACT_APP_STORE_DOMAIN}/products/${row.productId}`, "_blank")}
						>
							{ellipsisString(row.name, 14)}
						</div>
					),
				};
			}
			return info;
		}),
	];

	const parseOptions = (rawData: any[]) => {
		const result: Record<string, Set<string>> = {};
		rawData.forEach((attr) => {
			const typeName = attr.attributeType?.name;
			const attrValue = attr.attributeValue?.value;
			if (typeName && attrValue) {
				if (!result[typeName]) {
					result[typeName] = new Set();
				}
				result[typeName].add(attrValue);
			}
			if (Array.isArray(attr.measurements)) {
				attr.measurements.forEach((measurement) => {
					const fieldName = measurement.field?.name;
					const value = measurement.value;
					if (fieldName && value) {
						if (!result[fieldName]) {
							result[fieldName] = new Set();
						}
						result[fieldName].add(value);
					}
				});
			}
		});
		const mappedResult: Record<string, string[]> = {};
		Object.entries(result).forEach(([key, set]) => {
			mappedResult[key] = Array.from(set);
		});
		return mappedResult;
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품목록</PageTitle>
				<GeneralTaskList
					additionalParams={additionalParams}
					columns={columnInfosWithTask}
					fetchDataUrl="/products"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/products/export"
					excelFileName="products.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
				></GeneralTaskList>
			</div>
			{showDetailModal && selectedDetailItem && (
				<Modal title="상품 옵션 정보" onClose={() => setShowDetailModal(false)}>
					<div className="p-4 space-y-4">
						{selectedDetailItem.attributes && Object.keys(selectedDetailItem.attributes).length > 0 ? (
							Object.entries(selectedDetailItem.attributes).map(([optionName, values]: [string, string[]]) => (
								<div key={optionName}>
									<p className="font-semibold">{optionName}</p>
									<div className="flex flex-wrap gap-2 mt-1">
										{values.map((value) => (
											<span key={value} className="px-2 py-1 bg-gray-100 rounded text-sm">
												{value}
											</span>
										))}
									</div>
								</div>
							))
						) : (
							<p className="text-gray-500 text-sm">옵션 정보가 없습니다.</p>
						)}
					</div>
				</Modal>
			)}
		</Card>
	);
}
