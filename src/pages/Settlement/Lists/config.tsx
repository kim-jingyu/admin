import { Column } from "components/Table/Simple";

export const feeListColumns: Column[] = [
	{
		field: "commissionRateId",
		label: "수수료 ID",
		visible: true,
		editable: false,
		creatable: false,
	},
	{
		field: "sellerId",
		label: "판매자ID",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "name",
		label: "판매자",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "commissionRate",
		label: "수수료",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "yearMonth",
		label: "연도/월",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: true,
		editable: true,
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
