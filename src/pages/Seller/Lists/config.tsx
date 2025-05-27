import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import React from "react";
import { ellipsisString } from "utils/strUtil";

const statusLabelMap = {
	PENDING: "승인대기",
	REJECTED: "승인거절",
	ACTIVE: "활성화된 스토어",
	BLIND: "숨김 스토어",
};

const getStatusLabel = (status) => {
	return statusLabelMap[status] || status;
};

export const sellerListColumns: Column[] = [
	{
		field: "sellerId",
		label: "판매자ID",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "name",
		label: "스토어명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => (row.name ? ellipsisString(row.name, 15) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "description",
		label: "설명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => (row.description ? ellipsisString(row.description, 10) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "isActive",
		label: "활성화",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) =>
			typeof row.isActive === "boolean" ? row.isActive ? "활성" : "비활성" : <span className="text-gray-400">No Data</span>,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		creatable: false,
		editable: false,
		render: (value) => (value ? getStatusLabel(value) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "businessNumber",
		label: "사업자등록번호",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "representativeName",
		label: "대표자명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "businessAddress",
		label: "사업장 주소",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) =>
			row.businessAddress ? ellipsisString(row.businessAddress, 15) : <span className="text-gray-400">No Data</span>,
	},
	{
		field: "businessPhone",
		label: "사업장 전화번호",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "email",
		label: "이메일",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => (row.email ? ellipsisString(row.email, 20) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "bankName",
		label: "은행명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "bankAccount",
		label: "계좌번호",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "bankHolder",
		label: "예금주",
		visible: true,
		creatable: true,
		editable: true,
		render: (value) => (value ? value : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "logoUrl",
		label: "로고주소",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) => (row.logoUrl ? ellipsisString(row.logoUrl, 15) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "imageUrl",
		label: "이미지주소",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) => (row.imageUrl ? ellipsisString(row.imageUrl, 15) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "createdAt",
		label: "생성일",
		visible: true,
		render: (value) => (value ? formatDateTime(value) : <span className="text-gray-400">No Data</span>),
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		render: (value) => (value ? formatDateTime(value) : <span className="text-gray-400">No Data</span>),
	},
];

export const managerListColumns: Column[] = [
	{
		field: "managerId",
		label: "매니저ID",
		visible: true,
		creatable: true,
		editable: false,
	},
	{
		field: "password",
		label: "비밀번호",
		visible: false,
		creatable: true,
		editable: false,
	},
	{
		field: "name",
		label: "이름",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "passwordResetRequired",
		label: "비밀번호 재설정 필요",
		render: (value) => (value ? "○" : "✕"),
		align: "center",
		visible: true,
		creatable: false,
		editable: true,
		selectable: {
			getOptions: () => [
				{ value: true, name: "○" },
				{ value: false, name: "✕" },
			],
		},
	},
	{
		field: "seller",
		label: "판매자",
		visible: true,
		creatable: true,
		editable: false,
		render: (value, field, row) => {
			return row.seller?.name;
		},
	},
	{
		field: "role",
		label: "관리자권한",
		visible: true,
		creatable: true,
		editable: true,
		selectable: {
			getOptions: () => [
				{ value: "MAIN_MANAGER", name: "주매니저" },
				{ value: "SUB_MANAGER", name: "부매니저" },
			],
		},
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
		creatable: false,
		editable: false,
	},
	{
		field: "seller",
		label: "판매자",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return row.seller?.name;
		},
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
		label: "연도/월 (형식 yyyy-mm)",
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
