import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import { ellipsisString } from "utils/strUtil";

export const columns: Column[] = [
	{
		field: "categoryId",
		label: "카테고리ID",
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
		field: "slug",
		label: "슬러그",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "parentCategory",
		label: "상위카테고리",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return row.parentCategory?.name;
		},
	},
	{
		field: "imageUrl",
		label: "이미지",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.imageUrl, 15);
		},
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
	{
		field: "sortOrder",
		label: "정렬순서",
		visible: false,
	},
];
