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
import { feeListColumns } from "./config";
import { YearMonthPicker } from "components/Form/Datepicker/YearMonth";
import { formatYearMonth } from "utils/date";

interface FilterParams {
	sellerId?: number;
	yearMonth?: string;
	page: number;
	limit: number;
}

const FeeList = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [selectedSeller, setSelectedSeller] = useState(null);
	const [items, setItems] = useState([]);
	const [selectedDt, setSelectedDt] = useState(null);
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

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};
				if (selectedSeller && selectedSeller.value) {
					params.sellerId = selectedSeller.value;
				}
				if (selectedDt) {
					params.yearMonth = formatYearMonth(selectedDt);
				}
				console.log(params.yearMonth);
				const ret = await authClient.get(`/seller-commission-rates`, { params });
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
		[selectedSeller, selectedDt],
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
			if (validate(convertedData)) {
				return false;
			}
			await authClient.post(`/seller-commission-rates`, convertedData);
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
			if (validate(convertedData)) {
				return false;
			}
			await authClient.put(`/seller-commission-rates/${data.commissionRateId}`, _.omit(convertedData, ["commissionRateId"]));
			toast.success("수수료 정보가 수정되었습니다.");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("수수료 정보 수정에 실패했습니다.");
		}
		return true;
	};

	const validate = (data) => {
		if (!data.sellerId) {
			toast.warn("판매자를 선택해주세요.");
			return true;
		}
		if (!data.commissionRate) {
			toast.warn("수수료를 입력해주세요");
			return true;
		}
		if (!data.yearMonth) {
			toast.warn("날짜를 선택해주세요.");
			return true;
		}
		return false;
	};

	// const columnInfoWithSelectable = React.useMemo(() => {
	// 	const columns = [...feeListColumns];
	// 	const sellerIdColumn = columns.find((col) => col.field === "sellerId");
	// 	if (sellerIdColumn) {
	// 		sellerIdColumn.selectable = {
	// 			getOptions: () => [
	// 				{ name: "판매자를 선택하세요", value: "" },
	// 				...sellerInfos.map((seller: any) => ({
	// 					name: seller.name,
	// 					value: seller.sellerId,
	// 				})),
	// 			],
	// 		};
	// 	}
	// 	return columns;
	// }, [sellerInfos]);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>수수료목록</PageTitle>
				<h2>판매자</h2>
				<div className="flex flex-row justify-start items-center gap-4 mb-4">
					{/* 판매자 Select */}
					<div className="w-64">
						<Select
							items={[
								{ name: "선택사항없음", value: "" },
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

					{/* 연-월 Picker */}
					<div className="w-48">
						<YearMonthPicker
							selectedDt={selectedDt}
							onDtChanged={(date) => {
								setSelectedDt(date);
								setRefreshKey(_.uniqueId());
							}}
							placeholderText="연-월 선택 (예: 2025-05)"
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
