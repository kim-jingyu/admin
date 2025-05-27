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
		field: "order_item_settlement_id",
		label: "정산ID",
		visible: true,
	},
	{
		field: "orderId",
		label: "주문ID",
		visible: true,
	},
	{
		field: "seller_id",
		label: "판매자ID",
		visible: true,
	},
	{
		field: "seller_name",
		label: "판매자이름",
		visible: true,
		render: (value, field, row) => row.seller_name ?? "", // seller_name이 row에 있다고 가정
	},
	{
		field: "order_item_id",
		label: "상품거래ID", // "어떤 상품에 대한 정산인지"를 의미
		visible: true,
	},
	{
		field: "categoryId",
		label: "상품카테고리",
		visible: true,
	},
	{
		field: "product.name",
		label: "상품명",
		visible: true,
	},
	{
		field: "date",
		label: "정산일",
		visible: true,
	},
	{
		field: "item_amount",
		label: "매출 합계",
		visible: true,
	},
	{
		field: "platform_commission",
		label: "플랫폼 수수료",
		visible: true,
	},
	{
		field: "pg_fee",
		label: "결제대행사 수수료",
		visible: true,
	},
	{
		field: "tax_amount",
		label: "세금 합계",
		visible: true,
	},
	{
		field: "tax_free_amount",
		label: "세금 수수료 합계",
		visible: true,
	},
	{
		field: "net_amount",
		label: "정산 합계",
		visible: true,
	},

	{
		field: "created_at",
		label: "생성일시",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "updated_at",
		label: "수정일시",
		visible: true,
		render: formatDateTime,
	},
];
