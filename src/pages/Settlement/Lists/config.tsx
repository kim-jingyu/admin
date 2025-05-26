import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";

export const settlementColumns: Column[] = [
	{
		field: "settlementId",
		label: "정산ID",
		visible: true,
	},
	{
		field: "seller.sellerId",
		label: "판매자ID",
		visible: true,
		render: (value, field, row) => {
			return row.seller?.sellerId;
		},
	},
	{
		field: "seller.name",
		label: "판매자",
		visible: true,
		render: (value, field, row) => {
			return row.seller?.name;
		},
	},
	{
		field: "totalAmount",
		label: "매출 합계",
		visible: true,
	},
	{
		field: "platformCommission",
		label: "플랫폼 수수료",
		visible: true,
	},
	{
		field: "pgFee",
		label: "결제대행사 수수료",
		visible: true,
	},
	{
		field: "taxAmount",
		label: "세금 합계",
		visible: true,
	},
	{
		field: "taxFreeAmount",
		label: "세금 수수료 합계",
		visible: true,
	},
	{
		field: "netAmount",
		label: "정산 합계",
		visible: true,
	},
	{
		field: "yearMonth",
		label: "연도/월 (형식 yyyy-mm)",
		visible: true,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
	},
	{
		field: "settledAt",
		label: "정산날짜",
		visible: true,
		render: formatDateTime,
	},
];
