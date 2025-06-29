import { ProductStatusToKoEnum } from "common/enums";
import { InputFormat } from "components/Form/Input";
import { Column } from "components/Table/Simple";
import { formatBoolean, formatDate, formatDateTime, formatDollar, formatYen } from "components/Table/Simple/presets";
import { ellipsisString } from "utils/strUtil";

export const columns: Column[] = [
	{
		field: "productId",
		label: "상품ID",
		visible: true,
		render: (value, field, row) => {
			return `${row.id}  (${row.productId}) `;
		},
	},
	{
		field: "seller",
		label: "판매자",
		visible: true,
		render: (value, field, row) => {
			return row.seller?.name;
		},
	},
	{
		field: "category",
		label: "카테고리",
		visible: true,
		render: (value, field, row) => {
			return row.category?.name;
		},
	},
	{
		field: "name",
		label: "상품명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.name, 14);
		},
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.description, 10);
		},
	},
	{
		field: "isDisplayed",
		label: "활성화",
		visible: true,
		render: formatBoolean,
		align: "center",
	},
	{
		field: "price",
		label: "상품가",
		visible: true,
		creatable: true,
		editable: true,
		format: InputFormat.NUMBER,
		render: formatYen,
		align: "right",
	},
	{
		field: "discountAmount",
		label: "할인금액",
		visible: true,
		creatable: true,
		editable: true,
		format: InputFormat.NUMBER,
		render: formatYen,
		align: "right",
	},
	{
		field: "mainImage",
		label: "대표이미지",
		visible: false,
	},
	{
		field: "detail",
		label: "상세정보",
		visible: false,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		render: (value, field, row) => {
			return ProductStatusToKoEnum[value];
		},
	},
	{
		field: "quantity",
		label: "재고수량",
		visible: true,
		creatable: true,
		editable: true,
		align: "right",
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
		field: "images",
		label: "이미지",
		visible: false,
	},
	{
		field: "id",
		label: "고유id",
		visible: false,
	},
	{
		field: "version",
		label: "버전",
		visible: false,
	},
	{
		field: "contents",
		label: "상세페이지",
		visible: false,
	},
	{
		field: "isLatest",
		label: "최신여부",
		visible: false,
	},
];

export const recommendColumns: Column[] = [
	{
		field: "recommendProductId",
		label: "추천상품ID",
		visible: true,
	},
	{
		field: "sellerName",
		label: "판매자",
		visible: true,
	},
	{
		field: "productId",
		label: "상품ID",
		visible: true,
	},
	{
		field: "name",
		label: "상품명",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "categoryName",
		label: "카테고리",
		visible: true,
	},
	{
		field: "status",
		label: "상품상태",
		visible: true,
		render: (value, field, row) => {
			return ProductStatusToKoEnum[row.status];
		},
	},
	{
		field: "isDisplayed",
		label: "활성화여부",
		visible: true,
		render: (value, field, row) => {
			return row.isDisplayed ? "활성화" : "비활성화";
		},
	},
	{
		field: "description",
		label: "상품설명",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "createdAt",
		label: "추천날짜",
		visible: true,
		render: formatDateTime,
	},
];
