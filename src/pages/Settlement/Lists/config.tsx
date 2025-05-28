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

export const orderItemSettlementColumns = [
	{
		field: "orderItemSettlementId",
		label: "정산ID",
		visible: true,
	},
	{
		field: "orderId",
		label: "주문ID",
		visible: true,
		render: (value, field, row) => row.orderItem.order.orderId ?? "",
	},
	{
		field: "sellerId",
		label: "판매자ID",
		visible: true,
		render: (value, field, row) => row.seller.sellerId ?? "",
	},
	{
		field: "name",
		label: "판매자",
		visible: true,
		render: (value, field, row) => row.seller.name ?? "",
	},
	{
		field: "orderItem.orderItemId",
		label: "상품거래ID",
		visible: true,
	},
	{
		field: "category",
		label: "상품카테고리",
		visible: true,
		render: (value, field, row) => row.orderItem.product.category.parent.name ?? "",
	},
	{
		field: "product.name",
		label: "상품명",
		visible: true,
		render: (value, field, row) => row.orderItem.product.name ?? "",
	},
	{
		field: "date",
		label: "정산일",
		visible: true,
	},
	{
		field: "itemAmount",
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
		field: "createdAt",
		label: "생성일시",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "updatedAt",
		label: "수정일시",
		visible: true,
		render: formatDateTime,
	},
];
