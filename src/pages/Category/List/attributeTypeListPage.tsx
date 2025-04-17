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
import { columns } from "./attributeTypeConfig";
import Button from "components/Form/Button";

const AttributeTypeListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = { page, limit };
			const ret = await authClient.get(`/attributes/types`, { params });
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
			await authClient.post(`/attributes/types`, data);
			toast.success("Attribute type created successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to create attribute type");
		}
		return true;
	};

	const onEdit = async (data: any) => {
		try {
			if (_.isNil(data.id)) {
				throw new Error("id is required");
			}
			await authClient.put(`/attributes/types/${data.id}`, _.omit(data, ["id"]));
			toast.success("Attribute type updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update attribute type");
		}
		return true;
	};

	const onDelete = async (data: any) => {
		const ok = window.confirm("정말로 삭제하시겠습니까? 삭제 후 되돌릴 수 없습니다.");
		if (!ok) return;
		try {
			await authClient.delete(`/attributes/types/${data.id}`);
			toast.success("Attribute type deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete attribute type");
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
						navigate(`${URI.ATTRIBUTE_TYPE_EDITOR}/${row.id}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		// {
		// 	field: "translationTask",
		// 	label: "번역",
		// 	visible: true,
		// 	render: (value: any, field: string, row: any) => (
		// 		<IconButton
		// 			paddingClassName="px-2 py-1"
		// 			onButtonClicked={() => {
		// 				navigate(`${URI.ATTRIBUTE_TYPE_TRANSLATION_EDITOR}/${row.id}`);
		// 			}}>
		// 			<div className="text-xs">번역</div>
		// 		</IconButton>
		// 	),
		// },
		...columns.map((info) => ({ ...info })),
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>속성 유형 목록 정보</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					// isEditable={false}
					// isDeletable={true}
					// onCreate={onCreate}
					// onEdit={onEdit}
					onDelete={onDelete}
					createUrl={URI.ATTRIBUTE_TYPE_EDITOR}
					editUrl={URI.ATTRIBUTE_TYPE_EDITOR}
				/>
			</div>
		</Card>
	);
};

export default AttributeTypeListPage;
