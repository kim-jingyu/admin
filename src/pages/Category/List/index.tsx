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

	const WINDOW_SIZE = 20;

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/categories`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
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
				parentId: data.parent,
			};
			delete transformedData.parent;
			const ret = await authClient.post(`/categories`, transformedData);
			console.log("[onCreate] ret", ret);
			toast.success("카테고리가 성공적으로 저장되었습니다");
			// setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("카테고리 저장에 실패했습니다");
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
				parentId: data.parent,
			};
			delete transformedData.parent;
			const ret = await authClient.put(`/categories/${data.categoryId}`, _.omit(transformedData, ["categoryId"]));
			console.log("[onEdit] ret", ret);
			toast.success("카테고리가 성공적으로 수정되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("카테고리 수정에 실패했습니다");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("정말로 이 카테고리를 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/categories/${data.categoryId}`);
			console.log("[onDelete] ret", ret);
			toast.success("카테고리가 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("카테고리 삭제에 실패했습니다");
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
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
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
					}}
				>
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
					createUrl={URI.CATEGORY_EDITOR}
					// onCreate={onCreate}
					// onEdit={onEdit}
					onDelete={onDelete}
					windowSize={WINDOW_SIZE}
				/>
			</div>
		</Card>
	);
};

export default CategoryList;
