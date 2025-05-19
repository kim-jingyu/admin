import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";

export const columns: Column[] = [
	{
		field: "id",
		label: "ID",
		visible: true,
	},
	{
		field: "attributeType.name",
		label: "속성 유형",
		visible: true,
		creatable: false,
	},
	{
		field: "value",
		label: "값",
		visible: true,
		creatable: true,
		editable: true,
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
