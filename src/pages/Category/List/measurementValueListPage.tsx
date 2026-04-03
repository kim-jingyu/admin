import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import IconButton from 'components/Form/Button/Icon';
import PageTitle from 'components/Title/Page';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import _ from 'lodash';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { columns } from './measurementValueConfig';

const FILTERS = [
	{
		label: '측정 필드',
		field: 'measurementFieldId',
		fetchItems: async () => {
			try {
				const response = await authClient.get('/measurements/fields?limit=1000&page=1');
				return [
					{ name: '모든 필드', value: '' },
					...response.data.items.map((field: any) => ({
						name: field.name,
						value: field.id,
					})),
				];
			} catch (error) {
				console.error('Failed to fetch measurement fields:', error);
				return [{ name: '모든 필드', value: '' }];
			}
		},
	},
	{
		label: '카테고리',
		field: 'categoryId',
		fetchItems: async () => {
			try {
				const response = await authClient.get('/categories?limit=1000&page=1');
				return [
					{ name: '모든 카테고리', value: '' },
					...response.data.data.items.map((category: any) => ({
						name: category.name,
						value: category.categoryId,
					})),
				];
			} catch (error) {
				console.error('Failed to fetch categories:', error);
				return [{ name: '모든 카테고리', value: '' }];
			}
		},
	},
];

const MeasurementValueListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const columnInfosWithTask = [
		{
			field: 'task',
			label: '작업',
			visible: true,
			render: (value: any, field: string, row: any) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.MEASUREMENT_VALUE_EDITOR}/${row.id}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...columns.map((info) => ({ ...info })),
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>측정 값 목록</PageTitle>
				<GeneralTaskList
					columns={columnInfosWithTask}
					fetchDataUrl="/measurements/values"
					filters={FILTERS}
					showSearchInput={false}
					windowSize={100}
					randomKeyExternal={refreshKey}
				>
					<div className="flex justify-end space-x-2">
						<div>
							<Button onButtonClicked={() => navigate(`${URI.MEASUREMENT_VALUE_EDITOR}`)}>생성</Button>
						</div>
					</div>
				</GeneralTaskList>
			</div>
		</Card>
	);
};

export default MeasurementValueListPage;
