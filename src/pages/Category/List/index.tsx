import React, { useEffect, useState } from "react";
import PagingTable from "components/Table/Paging";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { voidPagingTableData } from "components/Table/Paging/helper";
import { columns } from "./config";
import axios from "axios";
import { toast } from "react-toastify";
import _ from "lodash";
import { ADMIN_SERVER_DOMAIN } from "config";
import { AdminClient, adminClient } from "apis/admin";
import { applyCategorySelectable } from "utils/helper";

const CategoryList = () => {
	const [categories, setCategories] = useState([]);
	const [categoryInfos, setCategoryInfos] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	useEffect(() => {
		AdminClient.getCategoryInfos().then((infos) => {
			setCategoryInfos(infos);
		});
	}, []);

	const fetchData = async () => {
		// setIsLoading(true);
		try {
			const params = {
				page: 1,
				limit: 100,
			};
			const ret = await adminClient.get(`/categories`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: 1,
				limit: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		} finally {
			// setIsLoading(false);
		}
	};

	const onCreate = async (data) => {
		console.log("[onCreate] callback", data);
		try {
			const transformedData = {
				...data,
				parentCategoryId: data.parentCategory,
			};
			delete transformedData.parentCategory;
			const ret = await adminClient.post(`/categories`, transformedData);
			console.log("[onCreate] ret", ret);
			toast.success("category saved successfully");
			// setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save category");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.categoryId)) {
				throw new Error("categoryId is required");
			}
			const transformedData = {
				...data,
				parentCategoryId: data.parentCategory,
			};
			delete transformedData.parentCategory;
			const ret = await adminClient.put(`/categories/${data.categoryId}`, _.omit(transformedData, ["categoryId"]));
			console.log("[onEdit] ret", ret);
			toast.success("category updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update category");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this category?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`/categories/${data.categoryId}`);
			console.log("[onDelete] ret", ret);
			toast.success("category deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete category");
		}
		return true;
	};

	const columnInfoWithSelectable = applyCategorySelectable(columns, categoryInfos);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>카테고리목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfoWithSelectable}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default CategoryList;
