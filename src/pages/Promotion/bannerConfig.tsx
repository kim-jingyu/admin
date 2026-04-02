import { Column } from 'components/Table/Simple';
import { formatBoolean, formatDateTime } from 'components/Table/Simple/presets';

export const columns: Column[] = [
	{
		field: 'bannerId',
		label: '배너ID',
		visible: true,
	},
	{
		field: 'startDate',
		label: '시작일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'endDate',
		label: '종료일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'title',
		label: '제목',
		visible: true,
		creatable: true,
	},
	{
		field: 'description',
		label: '설명',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'buttonText',
		label: '버튼텍스트',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'buttonLink',
		label: '버튼링크',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'isActive',
		label: '활성화',
		visible: true,
		creatable: false,
		render: formatBoolean,
		align: 'center',
	},
	{
		field: 'imageUrl',
		label: '대표이미지',
		visible: false,
	},
	{
		field: 'createdAt',
		label: '생성일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'updatedAt',
		label: '수정일',
		visible: true,
		render: formatDateTime,
	},
];

export const popUpBannerColumns: Column[] = [
	{
		field: 'popUpBannerId',
		label: '팝업 배너 아이디',
		visible: true,
		align: 'center',
	},
	{
		field: 'startDate',
		label: '시작일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'endDate',
		label: '종료일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'type',
		label: '배너 타입',
		visible: true,
		align: 'center',
		render: (type) => {
			if (type === 'HOME') {
				return '홈페이지';
			} else if (type === 'PRODUCT_DETAIL') {
				return '상품 상세 페이지';
			}
		},
	},
	{
		field: 'title',
		label: '제목',
		visible: true,
		align: 'center',
	},
	{
		field: 'description',
		label: '설명',
		visible: true,
		align: 'center',
	},
	{
		field: 'button.text',
		label: '버튼텍스트',
		visible: true,
		align: 'center',
	},
	{
		field: 'button.link',
		label: '버튼링크',
		visible: true,
		align: 'center',
	},
	{
		field: 'activeStatus',
		label: '활성화 여부',
		visible: true,
		align: 'center',
		render: (status) => {
			if (status === 'ACTIVE') {
				return '활성';
			} else if (status === 'INACTIVE') {
				return '비활성';
			}
		},
	},
	{
		field: 'createdAt',
		label: '생성일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'updatedAt',
		label: '수정일',
		visible: true,
		render: formatDateTime,
	},
];
