import { AdminClient } from "apis/admin";
import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { applyCategorySelectable } from "utils/helper";
import { columns } from "./config";

const CategoryList = () => {
	const navigate = useNavigate();

	const [categories, setCategories] = useState([]);
	const [categoryInfos, setCategoryInfos] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const WINDOW_SIZE = 100;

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
				limit: WINDOW_SIZE,
			};
			const ret = await authClient.get(`/categories`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page ?? 1,
				total: ret.data.data.total,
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
			const ret = await authClient.post(`/categories`, transformedData);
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
			const ret = await authClient.put(`/categories/${data.categoryId}`, _.omit(transformedData, ["categoryId"]));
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
			const ret = await authClient.delete(`/categories/${data.categoryId}`);
			console.log("[onDelete] ret", ret);
			toast.success("category deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete category");
		}
		return true;
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "수정",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.CATEGORY_EDITOR}/${row.categoryId}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: "optionTask",
			label: "옵션작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.CATEGORY_INFO_EDITOR}/${row.categoryId}`);
					}}>
					<div className="text-xs">옵션</div>
				</IconButton>
			),
			// align: "center",
		},
		{
			field: "translationTask",
			label: "번역작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.CATEGORY_TRANSLATION_EDITOR}/${row.categoryId}`);
					}}>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		...columns?.map((info) => {
			return info;
		}),
	];
	const columnInfoWithSelectable = applyCategorySelectable(columnInfosWithTask, categoryInfos);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>카테고리목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfoWithSelectable}
					isCrudable={true}
					isEditable={false}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
					windowSize={WINDOW_SIZE}
				/>
			</div>
		</Card>
	);
};

export default CategoryList;
