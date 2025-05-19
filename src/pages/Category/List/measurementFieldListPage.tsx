import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import Button from "components/Form/Button";
import IconButton from "components/Form/Button/Icon";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import _ from "lodash";
import React, { useState, useCallback, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./measurementFieldConfig";

const MeasurementFieldListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	// useEffect(() => {
	// 	AdminClient.getCategoryInfos().then((infos) => {
	// 		setCategoryInfos(infos);
	// 	});
	// }, []);
	
	const fetchCategories = useCallback(async () => {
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
	}, []);

	const FILTERS = useMemo(
		() => [
			{
				label: "카테고리",
				field: "categoryId",
				fetchItems: fetchCategories,
			},
		],
		[fetchCategories]
	);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: "task",
				label: "작업",
				visible: true,
				render: (value: any, field: string, row: any) => (
					<IconButton
						paddingClassName="px-2 py-1"
						onButtonClicked={() => {
							navigate(`${URI.MEASUREMENT_FIELD_EDITOR}/${row.id}`);
						}}>
						<div className="text-xs">수정</div>
					</IconButton>
				),
			},
			...columns.map((info) => ({ ...info })),
		],
		[navigate, columns]
	);

	const tableActions = useMemo(
		() => (
			<div className="flex justify-end space-x-2">
				<div>
					<Button onButtonClicked={() => navigate(`${URI.MEASUREMENT_FIELD_EDITOR}`)}>생성</Button>
				</div>
			</div>
		),
		[navigate]
	);

	const customFetchData = useCallback((items: any[]) => {
		return items; // No transformation needed if items are in correct format
	}, []);

	const onDelete = useCallback(
		async (data: any) => {
			const ok = window.confirm("정말로 삭제하시겠습니까? 삭제 후 되돌릴 수 없습니다.");
			if (!ok) return false;
			try {
				await authClient.delete(`/measurements/fields/${data.id}`);
				toast.success("Measurement field deleted successfully");
				setRefreshKey(_.uniqueId());
				return true;
			} catch (e) {
				console.error("[onDelete] error", e);
				toast.error("Failed to delete measurement field");
				return false;
			}
		},
		[]
	);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>측정 필드 목록 정보</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/measurements/fields"
					customFetchData={customFetchData}
					filters={FILTERS}
					showSearchInput={false}
					windowSize={1000}
					randomKeyExternal={refreshKey}>
					{tableActions}
				</GeneralTaskList>
			</div>
		</Card>
	);
};

export default MeasurementFieldListPage;