import {Column} from "components/Table/Simple";
import {formatDateTime} from "components/Table/Simple/presets";
import {PointHistoryDetailTypeToKo, PointHistoryTypeToKo} from "enum/point-history.enum";
import {VisibilityStatus} from "../../../share/enum/visibility-status.enum";
import {STORE_DOMAIN} from "../../../common/config";
import {Link} from "react-router-dom";
import React from "react";
import {SizeInfo} from "../../../share/enum/size-info.enum";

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
        field: "pointHistoryId",
        label: "포인트 히스토리 ID",
        visible: true,
        render: (value) => (!value ? "-" : value),
        align: "center",
    },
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
        field: "detailType",
        label: "상세 사항",
        visible: true,
        render: (value) => (!value ? "-" : PointHistoryDetailTypeToKo[value]),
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

export const reviewColumns: Column[] = [
    {
        field: "reviewId",
        label: "리뷰ID",
        visible: true,
    },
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
        field: 'height',
        label: '키',
        visible: true,
        editable: true,
        render: (value, field, row) => {
            if (row?.height) return row?.height;
            if (row?.user?.userBodyInfo?.height) return row?.user?.userBodyInfo?.height;
            return '';
        }
    },
    {
        field: 'weight',
        label: '몸무게',
        visible: true,
        editable: true,
        render: (value, field, row) => {
            if (row?.weight) return row?.weight;
            if (row?.user?.userBodyInfo?.weight) return row?.user?.userBodyInfo?.weight;
            return '';
        }
    },
    {
        field: "product.productId",
        label: "상품번호",
        visible: true,
        render: (value, field, row) => {
            const url = STORE_DOMAIN + "/product/" + value;
            return (
                <Link to={url} target="_blank" className="inline-block text-rose-600 px-6 py-2 rounded transition">
                    {`${row.product.id} (${row.product.productId})`}
                </Link>
            );
        },
    },
    {
        field: "product.name",
        label: "상품명",
        visible: true,
        render: (value) => (!value ? "-" : value),
    },
    {
        field: "rating",
        label: "별점",
        visible: true,
        creatable: true,
        editable: true,
        render: (value) => (!value ? "-" : value),
    },
    {
        field: "sizeInfo",
        label: "사이즈 정보",
        visible: true,
        creatable: true,
        editable: true,
        selectable: {
            getOptions: () => [
                { value: SizeInfo.SMALL, name: "작음" },
                { value: SizeInfo.FIT, name: "잘 맞음" },
                { value: SizeInfo.BIG, name: "큼" }
            ],
        },
        render: (value) => {
            if (value === SizeInfo.SMALL) return '작음';
            if (value === SizeInfo.FIT) return '잘 맞음';
            if (value === SizeInfo.BIG) return '큼';
            return '';
        },
    },
    {
        field: "content",
        label: "리뷰내용",
        visible: true,
        creatable: true,
        editable: true,
        textarea: true,
        render: (value) => (value && value.length > 15 ? `${value.slice(0, 15)}...` : value || "미입력"),
    },
    {
        field: "reviewerName",
        label: "리뷰어 이름",
        visible: true,
        editable: true,
    },
    {
        field: "visibilityStatus",
        label: "노출여부",
        visible: true,
        render: (value) => (value === VisibilityStatus.VISIBLE ? '노출' : '숨김'),
        editable: true,
        selectable: {
            getOptions: () => [
                { value: VisibilityStatus.VISIBLE, name: "노출" },
                { value: VisibilityStatus.HIDDEN, name: "숨김" },
            ],
        },
    },
    {
        field: "approvalStatus",
        label: "승인상태",
        visible: true,
        render: (value) => {
            if (!value) return "-";
            if (value === "NORMAL") return "정상";
            if (value === "REPORTED") return "신고됨";
            if (value === "BLIND") return "블라인드 처리";
            if (value === "REJECTED") return "거절";
            return value;
        },
        editable: true,
        selectable: {
            getOptions: () => [
                { value: "NORMAL", name: "정상" },
                { value: "REPORTED", name: "신고됨" },
                { value: "BLIND", name: "블라인드 처리" },
                { value: "REJECTED", name: "거절" },
            ],
        },
    },
    {
        field: "createdAt",
        label: "작성일",
        visible: true,
        editable: true,
        render: formatDateTime,
    },
    {
        field: "updatedAt",
        label: "수정일",
        visible: true,
        editable: true,
        render: formatDateTime,
    },
];
