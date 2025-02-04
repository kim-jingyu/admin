import { InputFormat } from "components/Form/Input";
import { Column } from "components/Table/Simple";
import { formatBoolean, formatDate, formatDateTime, formatDollar } from "components/Table/Simple/presets";

export const columns: Column[] = [
	{
		field: "bannerId",
		label: "배너ID",
		visible: true,
	},
	{
		field: "title",
		label: "제목",
		visible: true,
		creatable: true,
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "buttonText",
		label: "버튼텍스트",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "buttonLink",
		label: "버튼링크",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "isActive",
		label: "활성화",
		visible: true,
		creatable: false,
		render: formatBoolean,
		align: "center",
	},
	{
		field: "imageUrl",
		label: "대표이미지",
		visible: false,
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
