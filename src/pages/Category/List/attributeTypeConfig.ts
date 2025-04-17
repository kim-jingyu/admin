import { Column } from "components/Table/Simple";
import { formatBoolean, formatDateTime } from "components/Table/Simple/presets";

export const columns: Column[] = [
	{
		field: "id",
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
		field: "isOption",
		label: "옵션 여부",
		visible: true,
		creatable: true,
		editable: true,
		render: formatBoolean,
		align: "center",
		selectable: {
			getOptions: () => [
				{ value: true, name: "○" },
				{ value: false, name: "✕" },
			],
		},
	},
	// {
	// 	field: "is_required",
	// 	label: "필수 여부",
	// 	visible: true,
	// 	creatable: true,
	// 	editable: true,
	// 	render: formatBoolean,
	// 	align: "center",
	// 	selectable: {
	// 		getOptions: () => [
	// 			{ value: true, name: "○" },
	// 			{ value: false, name: "✕" },
	// 		],
	// 	},
	// },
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
