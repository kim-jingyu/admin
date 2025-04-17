import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import Button from "components/Form/Button";
import IconButton from "components/Form/Button/Icon";
import PageTitle from "components/Title/Page";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { columns } from "./attributeValueConfig";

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
					windowSize={1000}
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
