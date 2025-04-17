import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./attributeValueConfig";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import Button from "components/Form/Button";

const FILTERS = [
	{
		label: "속성유형",
		field: "attributeTypeId",
		fetchItems: async () => {
			try {
				const response = await authClient.get("/attributes/types");
				return [
					{ name: "모든 속성", value: "" },
					...response.data.data.items.map((attributeType: any) => ({
						name: attributeType.name,
						value: attributeType.id,
					})),
				];
			} catch (error) {
				console.error("Failed to fetch categories:", error);
				return [{ name: "모든 속성", value: "" }];
			}
		},
	},
];

const AttributeValueListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = { page, limit };
			const ret = await authClient.get(`/attributes/values`, { params });
			return {
				items: ret.data.data.items,
				page: page,
				total: ret.data.data.total || ret.data.data.items.length,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onCreate = async (data: any) => {
		try {
			await authClient.post(`/attributes/values`, data);
			toast.success("Attribute value created successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to create attribute value");
		}
		return true;
	};

	const onEdit = async (data: any) => {
		try {
			if (_.isNil(data.id)) {
				throw new Error("id is required");
			}
			await authClient.put(`/attributes/values/${data.id}`, _.omit(data, ["id"]));
			toast.success("Attribute value updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update attribute value");
		}
		return true;
	};

	const onDelete = async (data: any) => {
		const ok = window.confirm("Are you sure to delete this attribute value?");
		if (!ok) return;
		try {
			await authClient.delete(`/attributes/values/${data.id}`);
			toast.success("Attribute value deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete attribute value");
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
						navigate(`${URI.ATTRIBUTE_VALUE_EDITOR}/${row.id}`);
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
				<PageTitle>속성 값 목록</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/attributes/values"
					filters={FILTERS}
					showSearchInput={false}
					windowSize={100}
					randomKeyExternal={refreshKey}>
					<div className="flex justify-end space-x-2">
						<div>
							<Button onButtonClicked={() => navigate(`${URI.ATTRIBUTE_VALUE_EDITOR}`)}>생성</Button>
						</div>
					</div>
				</GeneralTaskList>
			</div>
		</Card>
	);
};

export default AttributeValueListPage;
