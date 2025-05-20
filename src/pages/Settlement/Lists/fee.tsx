import { AdminClient } from "apis/admin";
import authClient from "apis/auth";
import Card from "components/Card";
import Select from "components/Form/Select";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useCallback, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { applySellerSelectable } from "utils/helper";
import { feeListColumns } from "./config";

interface FilterParams {
	sellerId?: number;
	page: number;
	limit: number;
}

const FeeList = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [selectedSeller, setSelectedSeller] = useState(null);
	const [items, setItems] = useState([]);
	const navigate = useNavigate();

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

	// const fetchData = useCallback(async (page: number, limit: number) => {
	// 	try {
	// 		const params: FilterParams = { page, limit };
	// 		const ret = await authClient.get(`/seller-commission-rates/all`, { params });
	// 		// const items = ret.data.data.items || [];
	// 		const items = ret.data.data.items.map((item) => ({
	// 			...item,
	// 			sellerId: item.seller?.sellerId, // ✅ sellerId로 평탄화
	// 			name: item.seller?.name, // ✅ sellerName으로 평탄화
	// 		}));
	// 		setItems(items);
	// 		return {
	// 			items,
	// 			page: ret.data.data.page || 1,
	// 			total: ret.data.data.total || 0,
	// 		};
	// 	} catch (e) {
	// 		console.error("[fetchData] error", e);
	// 		toast.error("수수료 목록을 불러오는데 실패했습니다.");
	// 		return voidPagingTableData;
	// 	}
	// }, []);
	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};
				// 선택된 판매자가 있으면 sellerId 추가
				if (selectedSeller && selectedSeller.value) {
					params.sellerId = selectedSeller.value;
				}
				const ret = await authClient.get(`/seller-commission-rates/all`, { params });
				const items = ret.data.data.items.map((item) => ({
					...item,
					sellerId: item.seller?.sellerId,
					name: item.seller?.name,
				}));
				setItems(items);
				return {
					items,
					page: ret.data.data.page || 1,
					total: ret.data.data.total || 0,
				};
			} catch (e) {
				console.error("[fetchData] error", e);
				toast.error("수수료 목록을 불러오는데 실패했습니다.");
				return voidPagingTableData;
			}
		},
		[selectedSeller], // 의존성에 추가!
	);

	const convertDataTypes = (data) => {
		const convertedData = {
			sellerId: data.sellerId !== undefined ? Number(data.sellerId) : undefined,
			yearMonth: data.yearMonth !== undefined ? String(data.yearMonth) : undefined,
			commissionRate: data.commissionRate !== undefined ? Number(data.commissionRate) : undefined,
			description: data.description !== undefined ? String(data.description) : undefined,
		};
		return convertedData;
	};

	const onCreate = async (data) => {
		try {
			const convertedData = convertDataTypes(data);
			const ret = await authClient.post(`/seller-commission-rates`, convertedData);
			toast.success("수수료 등록에 성공하였습니다.");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("수수료 등록에 실패했습니다.");
		}
		return true;
	};

	const onEdit = async (data) => {
		try {
			if (_.isNil(data.commissionRateId)) {
				throw new Error("feeId is required");
			}
			const convertedData = convertDataTypes(data);
			const ret = await authClient.put(`/seller-commission-rates/${data.commissionRateId}`, _.omit(convertedData, ["commissionRateId"]));
			toast.success("수수료 정보가 수정되었습니다.");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("수수료 정보 수정에 실패했습니다.");
		}
		return true;
	};

	const columnInfoWithSelectable = React.useMemo(() => {
		const columns = [...feeListColumns];
		const sellerNameColumn = columns.find((col) => col.field === "seller.name");
		// if (sellerNameColumn) {
		// 	sellerNameColumn.selectable = {
		// 		getOptions: () => {
		// 			const registeredSellerIds = new Set(items.map((item) => item.seller?.sellerId));
		// 			const unregisteredSellers = sellerInfos.filter((seller) => !registeredSellerIds.has(seller.sellerId));
		// 			return [
		// 				{ name: "판매자를 선택하세요", value: "" },
		// 				...unregisteredSellers.map((seller: any) => ({
		// 					name: seller.name,
		// 					value: seller.sellerId,
		// 				})),
		// 			];
		// 		},
		// 	};
		// }
		return columns;
	}, [sellerInfos, items]);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>수수료목록</PageTitle>

				<div className="flex gap-4 mb-2">
					<div className="w-64">
						<Select
							upperLabel="판매자"
							items={[
								{ name: "모든 판매자", value: "" },
								...sellerInfos.map((seller: any) => ({
									name: seller.name,
									value: seller.sellerId,
								})),
							]}
							selectedItem={selectedSeller}
							onChange={(item) => {
								setSelectedSeller(item);
								setRefreshKey(_.uniqueId());
							}}
						/>
					</div>
				</div>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={feeListColumns}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
				/>
			</div>
		</Card>
	);
};

export default FeeList;
