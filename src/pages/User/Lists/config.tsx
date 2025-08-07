import { Column } from "components/Table/Simple";
import { formatDateTime } from "components/Table/Simple/presets";
import { PointHistoryTypeToKo } from "enum/point-history.enum";

export const columns: Column[] = [
	{
		field: "userId",
		label: "사용자ID",
		visible: true,
		creatable: true,
	},
	{
		field: "password",
		label: "비밀번호",
		visible: false,
		creatable: true,
	},
	{
		field: "name",
		label: "이름",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "email",
		label: "이메일",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "phoneNumber",
		label: "전화번호",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "point",
		label: "포인트",
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: "lineId",
		label: "라인아이디",
		visible: false,
		creatable: false,
		editable: false,
	},
	{
		field: "appleId",
		label: "애플아이디",
		visible: false,
		creatable: false,
		editable: false,
	},
	// {
	// 	field: "address",
	// 	label: "주소",
	// 	visible: true,
	// 	creatable: true,
	// 	editable: true,
	// },
	{
		field: "status",
		label: "상태",
		visible: true,
		render: (value, field, row) => {
			return row.status === "NORMAL" ? "활성" : "비활성";
		},
		creatable: true,
		editable: true,
		selectable: {
			getOptions: () => [
				{ value: "normal", name: "활성" },
				{ value: "blind", name: "비활성" },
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

export const pointColumn: Column[] = [
	{
		field: "user.userId",
		label: "사용자ID",
		visible: true,
		render: (value) => (!value ? "-" : value),
	},
	{
		field: "user.name",
		label: "고객명",
		visible: true,
		render: (value) => (!value ? "-" : value),
	},
	{
		field: "user.email",
		label: "고객이메일",
		visible: true,
		render: (value) => (!value ? "-" : value),
	},
	{
		field: "type",
		label: "상태",
		visible: true,
		render: (value) => (!value ? "-" : PointHistoryTypeToKo[value]),
	},
	{
		field: "points",
		label: "변동",
		visible: true,
		render: (value) => (!value ? "-" : value),
	},
	{
		field: "description",
		label: "변동사유",
		visible: true,
		render: (value) => (!value ? "-" : value),
	},
	{
		field: "createdAt",
		label: "변동일",
		visible: true,
		render: formatDateTime,
	},
];
