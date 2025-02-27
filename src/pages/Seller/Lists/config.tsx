import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import { ellipsisString } from "utils/strUtil";

export const sellerListColumns: Column[] = [
	{
		field: "sellerId",
		label: "판매자ID",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "name",
		label: "스토어명",
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.name, 15);
		},
	},
	{
		field: "password",
		label: "비밀번호",
		visible: false,
		creatable: false,
		editable: false,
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
		field: "businessLicense",
		label: "사업자등록번호",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		creatable: false,
		editable: false,
	},
	{
		field: "logoUrl",
		label: "로고주소",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) => {
			return ellipsisString(row.logoUrl, 15);
		},
	},
	{
		field: "imageUrl",
		label: "이미지주소",
		visible: true,
		creatable: false,
		editable: false,
		render: (value, field, row) => {
			return ellipsisString(row.imageUrl, 15);
		},
	},
	{
		field: "managers",
		label: "매니저목록",
		visible: false,
		creatable: false,
		editable: false,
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
		field: "translations",
		label: "번역",
		visible: false,
		creatable: false,
		editable: false,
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
