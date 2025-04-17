import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import Button from "components/Form/Button";
import IconButton from "components/Form/Button/Icon";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./measurementFieldConfig";

const FILTERS = [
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

const MeasurementFieldListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = { page, limit };
			const ret = await authClient.get(`/measurements/fields`, { params });
			return {
				items: ret.data.items,
				page: ret.data.page,
				total: ret.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onDelete = async (data: any) => {
		const ok = window.confirm("정말로 삭제하시겠습니까? 삭제 후 되돌릴 수 없습니다.");
		if (!ok) return;
		try {
			await authClient.delete(`/measurements/fields/${data.id}`);
			toast.success("Measurement field deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete measurement field");
		}
		return true;
	};

	const columnInfosWithTask = [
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
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>측정 필드 목록 정보</PageTitle>
				{/* <PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					onDelete={onDelete}
					createUrl={URI.MEASUREMENT_FIELD_EDITOR}
					editUrl={URI.MEASUREMENT_FIELD_EDITOR}
				/> */}

				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/measurements/fields"
					filters={FILTERS}
					showSearchInput={false}
					windowSize={1000}
					randomKeyExternal={refreshKey}>
					<div className="flex justify-end space-x-2">
						<div>
							<Button onButtonClicked={() => navigate(`${URI.MEASUREMENT_FIELD_EDITOR}`)}>생성</Button>
						</div>
					</div>
				</GeneralTaskList>
			</div>
		</Card>
	);
};

export default MeasurementFieldListPage;
