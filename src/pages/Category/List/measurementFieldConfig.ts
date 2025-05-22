import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";

export const columns: Column[] = [
	{
		field: "measurementFieldId",
		label: "ID",
		visible: true,
	},
	{
		field: "name",
		label: "이름",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "category.name",
		label: "카테고리",
		visible: true,
		creatable: false,
	},
	{
		field: "createdAt",
		label: "생성일",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		render: formatDateTime,
	},
];
