import {Column} from "components/Table/Simple";
import {formatDateTime} from "components/Table/Simple/presets";
import {SettlementStatusToKo} from "enum/settlement-status.enum";
import {formatJPY, formatKRW} from "utils/currencyUtil";
import {InputFormat} from "../../../components/Form/Input";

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
		label: "매출 합계(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "platformCommission",
		label: "플랫폼 수수료(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "platformCommissionVat",
		label: "플랫폼 수수료 VAT(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "pgFee",
		label: "결제대행사 수수료(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "pgFeeVat",
		label: "결제대행사 수수료 VAT(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "netAmount",
		label: "엔화 정산 금액(¥)",
		visible: true,
		render: (value: string) => formatJPY(value),
	},
	{
		field: "netAmountKrw",
		label: "원화 정산 금액(₩)",
		visible: true,
		render: (value: string) => formatKRW(value),
	},
	{
		field: "exchangeRate",
		label: "기준 환율(₩)",
		visible: true,
        exchangeRateEdit: true,
		render: (value: string) => formatKRW(value),
	},
	{
		field: "yearMonth",
		label: "연도/월 (형식 yyyy-mm)",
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

export const dailyPurchaseColumns: Column[] = [
    {
        field: "influencerDailySettlementId",
        label: "정산ID",
        visible: true,
    },
	{
		field: "influencerName",
		label: "인플루언서닉네임",
		visible: true,
		creatable: false,
		editable: false,
		render: (value: any, field: string) => value ?? "-",
	},
	{
		field: "influencerId",
		label: "인플루언서ID",
		visible: true,
		creatable: false,
		editable: false,
		render: (value: any, field: string) => value ?? "-",
	},
	{
		field: "orderItemId",
		label: "상품주문ID",
		visible: true,
		creatable: false,
		editable: false,
		render: (value: any, field: string) => value ?? "-",
	},
	{
		field: "influencerCommission",
		label: "인플루언서 수수료(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "pgFee",
		label: "PG 수수료(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
    {
        field: "pgFeeVat",
        label: "PG 수수료 VAT(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
        creatable: false,
        editable: false,
    },
	{
		field: "itemAmount",
		label: "총 판매 금액(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "settlementDate",
		label: "정산 완료 날짜/시간",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
	{
		field: "date",
		label: "정산 기준일",
		visible: true,
		creatable: false,
		editable: false,
	},
];

export const monthlyColumns: Column[] = [
    {
        field: "influencerMonthlySettlementId",
        label: "정산ID",
        visible: true,
    },
	{
		field: "influencerName",
		label: "인플루언서닉네임",
		visible: true,
		creatable: false,
		editable: false,
		render: (value: any, field: string) => value ?? "-",
	},
	{
		field: "influencerId",
		label: "인플루언서ID",
		visible: true,
		creatable: false,
		editable: false,
		render: (value: any, field: string) => value ?? "-",
	},
	{
		field: "influencerCommission",
		label: " 인플루언서 수수료(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "pgFee",
		label: "PG 수수료(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "platformCommission",
		label: "플랫폼 수수료(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "totalAmount",
		label: "총 판매 금액(¥)",
        visible: true,
        render: (value: string) => formatJPY(value),
		creatable: false,
		editable: false,
	},
	{
		field: "status",
		label: "정산 처리 상태",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => {
			return SettlementStatusToKo[value];
		},
	},
	{
		field: "yearMonth",
		label: "정산 연/월",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "settledAt",
		label: "정산 완료 날짜/시간",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
];
