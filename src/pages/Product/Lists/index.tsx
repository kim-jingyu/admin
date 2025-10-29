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
import { AdminClient } from "apis/admin";
import { ProductStatusEnum } from "common/enums";
import { STORE_DOMAIN } from "common/config";
import { SellerSearchSelect } from "components/Search/seller-search";
import {randomString} from "../../../utils/math";

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "등록일", field: "created_at" },
];

export default function ProductLists({ disableStatusFilter = false, defaultFilter = {}, }) {
    const {
        productParams: additionalParams,
        setProductParams: setAdditionalParams,
        selectedSeller,
        setSelectedSeller
    } = useProductParams();

	const [refreshKey, setRefreshKey] = useState<string>(Date.now().toString());
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
	const [isActiveChecked, setIsActiveChecked] = useState(null);
	const [isSoldOutChecked, setIsSoldOutChecked] = useState(null);
	const [status, setStatus] = useState(null);

	const location = useLocation();
	const navigate = useNavigate();

    useEffect(() => {
        setAdditionalParams((prev) => ({
            ...defaultFilter,
            ...prev,
        }));
    }, [defaultFilter, setAdditionalParams]);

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
			/*
			{
				label: "셀러",
				field: "sellerId",
				fetchItems: async () => {
					try {
						const response = await authClient.get("/sellers?limit=1000&page=1");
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
			*/
			{
				label: "카테고리",
				field: "categoryId",
				fetchItems: async () => {
					try {
						const response = await authClient.get("/categories?limit=1000&page=1");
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

	const fetchData = async (page: number = 1, limit: number, additionalParams?: any) => {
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
			toast.success("상품이 성공적으로 저장되었습니다");
			setRefreshKey(Date.now().toString());
			return response.data.success;
		} catch (error) {
			console.error("[onCreate] error", error);
			toast.error("상품 저장에 실패했습니다");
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
			toast.success("상품이 성공적으로 수정되었습니다");
			setRefreshKey(Date.now().toString());
			return response.data.success;
		} catch (error) {
			console.error("[onEdit] error", error);
			toast.error("상품 수정에 실패했습니다");
			return false;
		}
	};

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);
		try {
			const productAttributes = await authClient.get(`/product-attributes/products/${row.productId}`);
			const parsed = parseOptions(productAttributes.data.data);
			setSelectedDetailItem({
				productId: row.productId,
				id: row.id,
				attributes: parsed,
			});
			setIsActiveChecked(productAttributes.data.data[0].product.isDisplayed);
			setIsSoldOutChecked(productAttributes.data.data[0].product.isSoldOut);
			setStatus(parsed.status);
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
        ...columns.map((info) => {
            if (info.field === "name") {
                return {
                    ...info,
                    render: (value: any, field: string, row: any) => (
                        <div
                            className="cursor-pointer hover:text-blue-600"
                            onClick={() => window.open(`${STORE_DOMAIN}/product/${row.productId}`, "_blank")}
                        >
                            {ellipsisString(row.name, 14)}
                        </div>
                    ),
                };
            }

            // 'discountPrice' 필드 다음에 listOnlyColumns 삽입
            if (info.field === "discountAmount" && location.pathname.includes("/lists")) {
                return [
                    info,
                    {
                        field: "productDisplay",
                        label: "상품활성화",
                        visible: true,
                        align: "center" as const,
                        render: (value: any, _field: string, row: any) => {
                            const isPending = row.status === ProductStatusEnum.PENDING;
                            const isDisplayChecked = row.status === ProductStatusEnum.ON_SALE || row.isDisplayed;
                            return (
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={async () => {
                                        const newValue = !isDisplayChecked;
                                        await updateActiveStatus(newValue, row.id);
                                        setRefreshKey(randomString());
                                    }}
                                    className={`px-3 py-2 rounded-md font-semibold transition-colors ${
                                        isPending
                                            ? 'bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed'
                                            : isDisplayChecked
                                                ? "bg-pink-400 text-white"
                                                : "bg-gray-200 text-gray-700"
                                    }`}
                                >
                                    {isPending ? "승인대기" : isDisplayChecked ? "활성화됨" : "비활성화됨"}
                                </button>
                            );
                        },
                    },
                    {
                        field: "soldOut",
                        label: "상품재고상태",
                        visible: true,
                        align: "center" as const,
                        render: (_value: any, _field: string, row: any) => {
                            const isPending = row.status === ProductStatusEnum.PENDING;
                            const isSoldOutChecked = row.status === ProductStatusEnum.SOLD_OUT;
                            return (
                                <button
                                    type="button"
                                    disabled={isPending}
                                    onClick={async () => {
                                        const newValue = !isSoldOutChecked;
                                        await updateSoldOutStatus(newValue, row.id);
                                        setRefreshKey(randomString());
                                    }}
                                    className={`px-3 py-2 rounded-md font-semibold transition-colors ${
                                        isPending
                                            ? 'bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed'
                                            : isSoldOutChecked 
                                                ? "bg-red-400 text-white"
                                                : "bg-blue-200 text-blue-700"
                                    }`}
                                >
                                    {isSoldOutChecked ? "품절" : "재고있음"}
                                </button>
                            );
                        },
                    },
                ];
            }

            return info;
        }).flat(), // 수정: map 결과를 평평하게 펼치기
    ];

	const parseOptions = (rawData: any[]) => {
		const result: Record<string, any[]> = {};
		rawData.forEach((attr) => {
			const typeName = attr.attributeType?.name;
			if (typeName) {
				if (!result[typeName]) {
					result[typeName] = [];
				}
				result[typeName].push(attr);
			}
		});
		return result;
	};

	const updateActiveStatus = async (isDisplayed: boolean, productId: number) => {
		return AdminClient.updateIsDisplayed({ isDisplayed }, productId);
	};

	const updateSoldOutStatus = async (isSoldOut: boolean, productId: number) => {
		return AdminClient.updateIsSoldOut({ isSoldOut }, productId);
	};
	const updateStatus = async (status: ProductStatusEnum, productId: number) => {
		return AdminClient.updateStatus({ status }, productId);
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품목록</PageTitle>
				<SellerSearchSelect
					selectedSeller={selectedSeller}
					onSellerChange={(seller) => {
						setSelectedSeller(seller);
						setAdditionalParams((prev) => ({
                            ...defaultFilter,
							...prev,
							sellerId: seller ? seller.sellerId : null,
						}));
					}}
				/>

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
					<div className="p-4 space-y-6">
						{/* 옵션 정보 섹션 */}
						<div>
							{location.pathname.includes("/list") && (
								<div>
									<h3 className="text-lg font-semibold mb-3">상품 상태 옵션</h3>
									<div className="flex justify-start gap-4 mb-6 bg-gray-50 p-4 rounded-lg">
										<label className="flex items-center cursor-pointer">
											<input
												type="checkbox"
												checked={isActiveChecked ?? false}
												onChange={async () => {
													const next = !isActiveChecked;
													setIsActiveChecked(next);
													const productId = selectedDetailItem.id;
													await updateActiveStatus(next, productId);
												}}
												className="sr-only"
											/>
											<div
												className={`w-10 h-6 rounded-full p-1 duration-300 ${
													isActiveChecked ? "bg-pink-300" : "bg-gray-200"
												}`}
											>
												<div
													className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ${
														isActiveChecked ? "translate-x-4" : ""
													}`}
												></div>
											</div>
											<span className="ml-3 text-sm font-medium">{isActiveChecked ? "활성화" : "비활성화"}</span>
										</label>
										<label className="flex items-center cursor-pointer">
											<input
												type="checkbox"
												checked={isActiveChecked ?? false}
												onChange={async () => {
													const next = !isSoldOutChecked;
													setIsSoldOutChecked(next);
													const productId = selectedDetailItem.id;
													await updateSoldOutStatus(next, productId);
												}}
												className="sr-only"
											/>
											<div
												className={`w-10 h-6 rounded-full p-1 duration-300 ${
													isSoldOutChecked ? "bg-pink-300" : "bg-gray-200"
												}`}
											>
												<div
													className={`bg-white w-4 h-4 rounded-full shadow-md transform duration-300 ${
														isSoldOutChecked ? "translate-x-4" : ""
													}`}
												></div>
											</div>
											<span className="ml-3 text-sm font-medium">{isSoldOutChecked ? "품절" : "재고있음"}</span>
										</label>
										<div className="flex items-center gap-2 bg-gray-50 border border-gray-200 rounded-lg px-4 py-2 shadow-sm">
											{/* 드롭다운 */}
											<select
												className="ml-2 px-2 py-1 pr-8 border rounded appearance-none"
												value={status}
												onChange={async (e) => {
													const nextStatus = e.target.value;
													setStatus(nextStatus);
												}}
											>
												<option value="ON_SALE">판매중</option>
												<option value="SALE_STOPPED">판매중지</option>
												<option value="SALE_ENDED">판매종료</option>
											</select>
											<button
												className="px-3 py-1 bg-pink-400 text-white rounded hover:bg-pink-500 active:bg-pink-600 transition-colors shadow-sm"
												onClick={async () => {
													const productId = selectedDetailItem.productId;
													await updateStatus(ProductStatusEnum[status], productId);
												}}
											>
												저장
											</button>
										</div>
									</div>
								</div>
							)}
							<h3 className="text-lg font-semibold mb-3">옵션 정보</h3>
							{selectedDetailItem.attributes && Object.keys(selectedDetailItem.attributes).length > 0 ? (
								<div className="space-y-4">
									{Object.entries(selectedDetailItem.attributes).map(([optionName, values]: [string, any[]]) => (
										<div key={optionName} className="bg-gray-50 p-3 rounded-lg">
											<p className="font-medium text-gray-700 mb-2">{optionName}</p>
											<div className="flex flex-wrap gap-2">
												{values.map((value) => (
													<span key={value.id} className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm">
														{value.attributeValue.value}
													</span>
												))}
											</div>
										</div>
									))}
								</div>
							) : (
								<p className="text-gray-500 text-sm">옵션 정보가 없습니다.</p>
							)}
						</div>

						{/* 측정 정보 섹션 */}
						<div>
							<h3 className="text-lg font-semibold mb-3">측정 정보</h3>
							{selectedDetailItem.attributes && selectedDetailItem.attributes["size"] ? (
								<div className="space-y-4">
									{selectedDetailItem.attributes["size"].map((value) => (
										<div key={value.id} className="bg-gray-50 p-3 rounded-lg">
											<div className="flex items-center gap-2 mb-3">
												<span className="px-3 py-1 bg-white border border-gray-200 rounded-md text-sm font-medium">
													{value.attributeValue.value}
												</span>
											</div>
											{value.measurements && value.measurements.length > 0 ? (
												<div className="grid grid-cols-2 gap-2">
													{value.measurements.map((measurement) => (
														<div
															key={measurement.measurementValueId}
															className="bg-white p-2 rounded-md border border-gray-200"
														>
															<p className="text-sm text-gray-600">{measurement.field.name}</p>
															<p className="text-sm font-medium">{measurement.value}</p>
														</div>
													))}
												</div>
											) : (
												<p className="text-gray-500 text-sm">측정 정보가 없습니다.</p>
											)}
										</div>
									))}
								</div>
							) : (
								<p className="text-gray-500 text-sm">사이즈 측정 정보가 없습니다.</p>
							)}{" "}
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
}
