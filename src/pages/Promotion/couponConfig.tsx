import { Column } from "components/Table/Simple";
import { formatBoolean, formatDateTime } from "components/Table/Simple/presets";
import { CouponStatusToKo } from "share/enum/coupon-status.enum";

// maxRedemptionsPerUser: null;
// maximumDiscountAmount: null;
// minimumOrderAmount: "0.00";
export const columns: Column[] = [
	{
		field: "couponId",
		label: "쿠폰ID",
		visible: true,
	},
	{
		field: "code",
		label: "코드",
		visible: true,
		creatable: true,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) => {
			return CouponStatusToKo[value];
		},
	},
	{
		field: "discountAmount",
		label: "할인금액",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return value ?? "-";
		},
	},
	{
		field: "discountPercentage",
		label: "할인률",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return value ?? "-";
		},
	},
	{
		field: "maxRedemptionsPerUser",
		label: "유저당발급수",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return value ?? "제한없음";
		},
	},
	{
		field: "maximumDiscountAmount",
		label: "최대할인금액",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return value ?? "-";
		},
	},
	{
		field: "minimumOrderAmount",
		label: "최소주문금액",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "seller.name",
		label: "대상",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return value ?? "전체";
		},
	},
	{
		field: "startDate",
		label: "쿠폰사용시작일",
		visible: true,
		creatable: true,
		editable: true,
		render: formatDateTime,
	},
	{
		field: "expiryDate",
		label: "쿠폰사용만료일",
		visible: true,
		creatable: true,
		editable: true,
		render: formatDateTime,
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
