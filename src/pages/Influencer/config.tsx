import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import React from "react";

export const influencerListColumns: Column[] = [
	{
		field: "influencerId",
		label: "인플루언서ID",
		visible: true,
		creatable: true,
		editable: false,
	},
    {
        field: "isAddressEnrolled",
        label: "주소 등록 여부",
        visible: true,
        creatable: true,
        editable: false,
        render: (value) => (value ? "○" : "✕"),
        align: "center",
    },
	{
		field: "email",
		label: "이메일",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "name",
		label: "이름",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "referralCode",
		label: "추천 코드",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "introduction",
		label: "소개",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (
			<div className="max-w-xs truncate" title={value}>
				{value}
			</div>
		),
	},
	{
		field: "isActive",
		label: "활성화상태",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? "○" : "✕"),
		align: "center",
		selectable: {
			getOptions: () => [
				{ value: true, name: "○" },
				{ value: false, name: "✕" },
			],
		},
	},
	{
		field: "passwordResetRequired",
		label: "비밀번호 재설정 필요",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? "○" : "✕"),
		align: "center",
		selectable: {
			getOptions: () => [
				{ value: true, name: "○" },
				{ value: false, name: "✕" },
			],
		},
	},
	{
		field: "profileImageUrl",
		label: "프로필이미지",
		visible: true,
		creatable: true,
		editable: true,
		// render: (value, field, row) => {
		// 	return ellipsisString(value, 15);
		// },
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
