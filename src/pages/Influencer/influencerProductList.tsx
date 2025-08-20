import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { influencerProductListColumns } from "./productConfig";
import { STORE_DOMAIN } from "common/config";
import { Search } from "lucide-react";

interface InfluencerProductSearchRequest {
	[key: string]: string | string[] | undefined;
	influencerId: string,
	influencerName: string,
	influencerProductId: string,
	productName: string,
}

const InfluencerProductList = () => {
	const [inputFilters, setInputFilters] = useState<InfluencerProductSearchRequest>({
		influencerId: "",
		influencerName: "",
		influencerProductId: "",
		productName: "",
	})
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [productStates, setProductStates] = useState({});
	const [searchFilters, setSearchFilters] = useState<InfluencerProductSearchRequest>();
	const navigate = useNavigate();

	const debouncedSetSearchFilters = useMemo(
		() => 
			_.debounce((filters: InfluencerProductSearchRequest) => {
				setSearchFilters(filters);
			}, 500),
		[]
	);

	useEffect(() => {
		debouncedSetSearchFilters(inputFilters);
	}, [inputFilters, debouncedSetSearchFilters]);

	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [searchFilters]);

	const fetchData = async (page: number = 1, limit: number, filters: InfluencerProductSearchRequest) => {
		try {
			const params = {
				page,
				limit,
				influencerId: filters?.influencerId,
				influencerName: filters?.influencerName,
				influencerProductId: filters?.influencerProductId,
				productName: filters?.productName,
			};
			const ret = await authClient.get(`/influencer-products`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			toast.error("인플루언서 상품 목록을 불러오는데 실패했습니다.");
			return voidPagingTableData;
		}
	};

	const onDelete = async (data) => {
		const ok = window.confirm("이 인플루언서 상품을 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			await authClient.delete(`/influencer-products/${data.influencerProductId}`);
			toast.success("인플루언서 상품이 삭제되었습니다.");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("인플루언서 상품 삭제에 실패했습니다.");
		}
		return true;
	};

	const updateProductState = useCallback((influencerProductId, field, value) => {
		setProductStates((prev) => ({
			...prev,
			[influencerProductId]: {
				...prev[influencerProductId],
				[field]: value,
			},
		}));
	}, []);

	const getProductState = useCallback(
		(influencerProductId, field, defaultValue = false) => {
			return productStates[influencerProductId]?.[field] ?? defaultValue;
		},
		[productStates],
	);

	const updateActiveStatus = async (isActive, influencerProductId) => {
		try {
			return authClient.patch(`/influencer-products/${influencerProductId}/active`, { isActive });
		} catch (error) {
			console.error("Failed to update influencer product active status:", error);
			updateProductState(influencerProductId, "isActiveChecked", !isActive);
			toast.error("인플루언서 상품의 활성화 상태를 변경하지 못했습니다.");
		}
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.INFLUENCER_PRODUCT_EDITOR}/${row.influencerProductId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: "link",
			label: "이동",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						window.open(
							// process.env.REACT_APP_STORE_DOMAIN} STORE_DOMAIN
							`${STORE_DOMAIN}/product/${row.product.productId}/influencer/${row.influencerProductId}`,
							"_black",
						);
					}}
				>
					<div className="text-xs">이동</div>
				</IconButton>
			),
		},
		{
			field: "influencerProductActive",
			label: "활성화 상태",
			visible: true,
			align: "center" as const,
			render: (value, field, row) => {
				const isPending = row.productStatus === "PENDING";
				const isActiveChecked = getProductState(row.influencerProductId, "isActiveChecked", row.isActive || false);
				return (
					<button
						type="button"
						disabled={isPending}
						onClick={() => {
							const newValue = !isActiveChecked;
							updateProductState(row.influencerProductId, "isActiveChecked", newValue);
							updateActiveStatus(newValue, row.influencerProductId);
						}}
						className={`px-3 py-2 rounded-md font-semibold transition-colors
                      ${
							isPending
								? "bg-gray-100 text-gray-400 border border-gray-300 cursor-not-allowed"
								: isActiveChecked
								? "bg-pink-400 text-white"
								: "bg-gray-200 text-gray-700"
						}
                   `}
					>
						{isPending ? "승인 대기" : isActiveChecked ? "활성화" : "비활성화"}
					</button>
				);
			},
		},
		...influencerProductListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 상품 목록</PageTitle>
				<div className="mb-6">
					<div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm gap-3">
						<Search className="w-4 h-4 text-gray-400" />
						<input
							type="text"
							placeholder="인플루언서 ID"
							value={inputFilters?.influencerId}
							onChange={(e) => setInputFilters({ ...inputFilters, influencerId: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="인플루언서 이름"
							value={inputFilters?.influencerName}
							onChange={(e) => setInputFilters({ ...inputFilters, influencerName: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="인플루언서 상품 ID"
							value={inputFilters?.influencerProductId}
							onChange={(e) => setInputFilters({ ...inputFilters, influencerProductId: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="상품 이름"
							value={inputFilters?.productName}
							onChange={(e) => setInputFilters({ ...inputFilters, productName: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
					</div>
				</div>

				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					additionalParams={searchFilters}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_PRODUCT_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={100}
				/>
			</div>
		</Card>
	);
};

export default InfluencerProductList;
