import { Column } from "components/Table/Simple";

export const feeListColumns: Column[] = [
	{
		field: "seller.sellerId",
		label: "판매자ID",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "seller.name",
		label: "판매자",
		visible: true,
		creatable: true,
		editable: false,
		selectable: {
			getOptions: () => [],
		},
	},
	{
		field: "commissionRate",
		label: "수수료",
		visible: true,
		creatable: true,
		editable: false,
	},
	{
		field: "yearMonth",
		label: "연도/월",
		visible: true,
		creatable: true,
		editable: false,
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: true,
		editable: false,
	},
	{
		field: "createdAt",
		label: "생성일",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		creatable: false,
		editable: false,
	},
];
