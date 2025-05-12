import authClient from "apis/auth";
import { ProductStatusEnum } from "common/enums";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { columns } from "./config";
import GeneralTaskList from "containers/Task/GeneralTaskList";

const FILTERS = [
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

const ApprovalProductLists = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const fetchData = async (page: number, limit: number, additionalParams?: any) => {
		try {
			const params = {
				page,
				limit,
				statusList: ProductStatusEnum.PENDING.toString(),
				...additionalParams,
			};

			const ret = await authClient.get(`/products`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	

	const onCreate = async (data) => {
		console.log("[onCreate] callback", data);
		try {
			const ret = await authClient.post(`/products`, data);
			console.log("[onCreate] ret", ret);
			toast.success("product saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save product");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.productId)) {
				throw new Error("productId is required");
			}
			if (_.isNil(data.price)) {
				throw new Error("price is required");
			}
			// stockQuantity
			if (_.isNil(data.stockQuantity)) {
				throw new Error("stockQuantity is required");
			}
			// price to number
			data.price = Number(data.price);
			// stockQuantity to number
			data.stockQuantity = Number(data.stockQuantity);
			const ret = await authClient.put(`/products/${data.productId}`, _.omit(data, ["productId"]));
			console.log("[onEdit] ret", ret);
			toast.success("product updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update product");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this product?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/products/${data.productId}`);
			console.log("[onDelete] ret", ret);
			toast.success("product deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete product");
		}
		return true;
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>상품검수</PageTitle>
				<GeneralTaskList
					columns={columns}
					fetchDataUrl="/products"
					filters={FILTERS}
					customFetchPagingData={fetchData}
					randomKeyExternal={refreshKey}
					windowSize={20}
				/>
			</div>
		</Card>
	);
};

export default ApprovalProductLists;
