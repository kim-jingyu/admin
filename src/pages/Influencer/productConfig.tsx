import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import React from "react";

export const influencerProductListColumns: Column[] = [
	{
		field: "influencerProductId",
		label: "ID",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "influencer.name",
		label: "인플루언서",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "product.name",
		label: "상품명",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "collaboration",
		label: "콜라보 여부",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "startDate",
		label: "시작일",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => value ? new Date(value).toLocaleDateString() : "",
	},
	{
		field: "endDate",
		label: "종료일",
		visible: true,
		creatable: false,
		editable: false,
        render: (value) => value ? new Date(value).toLocaleDateString() : "",
	},
	{
		field: "commissionRate",
		label: "수수료율",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => `${value}%`,
		align: "right",
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "createdAt",
		label: "생성일",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
];


export const influencerPreSaleProductListColumns: Column[] = [
	{
		field: "influencerPreSaleProductId",
		label: "ID",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "influencer.name",
		label: "인플루언서",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "preSaleProduct.product.name",
		label: "상품명",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "collaboration",
		label: "콜라보 여부",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "startDate",
		label: "시작일",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => value ? new Date(value).toLocaleDateString() : "",
	},
	{
		field: "endDate",
		label: "종료일",
		visible: true,
		creatable: false,
		editable: false,
        render: (value) => value ? new Date(value).toLocaleDateString() : "",
	},
	{
		field: "commissionRate",
		label: "수수료율",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => `${value}%`,
		align: "right",
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "createdAt",
		label: "생성일",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		creatable: false,
		editable: false,
		render: formatDateTime,
	},
];
