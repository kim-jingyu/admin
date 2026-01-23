import { Column } from 'components/Table/Simple';
import { formatDateTime } from 'components/Table/Simple/presets';
import { ellipsisString } from 'utils/strUtil';
import React from 'react';
import Checkbox from 'components/Form/Checkbox';

export const columns: Column[] = [
	{
		field: 'categoryId',
		label: '카테고리ID',
		visible: true,
	},
	{
		field: 'name',
		label: '이름',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'isOpen',
		label: '공개여부',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return (
				<Checkbox
					checked={value}
					data={{ row, field }}
				/>
			);
		},
	},
	{
		field: 'parent.name',
		label: '상위카테고리',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return row.parent?.name || '';
		},
	},
	{
		field: 'imageUrl',
		label: '이미지',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return <span title={row.imageUrl}>{ellipsisString(row.imageUrl, 15)}</span>;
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
	{
		field: 'sortOrder',
		label: '정렬순서',
		visible: false,
	},
];

export const attributeCategoryColumns: Column[] = [
	{
		field: 'attributeCategoryId',
		label: '카테고리ID',
		visible: true,
	},
	{
		field: 'sortOrder',
		label: '정렬순서',
		visible: true,
	},
	{
		field: 'name',
		label: '이름',
		visible: true,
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
