import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { columns } from './attributeTypeConfig';
import Modal from 'components/Modal';

const AttributeTypeListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = { page, limit: 1000 };
			const ret = await authClient.get(`/attributes/types`, { params });
			return {
				items: ret.data.data.items,
				page: page,
				total: ret.data.data.total || ret.data.data.items.length,
			};
		} catch (e) {
			console.error('[fetchData] error', e);
			return voidPagingTableData;
		}
	};

	const columnInfosWithTask = [
		{
			field: 'task',
			label: '작업',
			visible: true,
			render: (value: any, field: string, row: any) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.ATTRIBUTE_TYPE_EDITOR}/${row.id}`);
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
				<PageTitle>속성 유형 목록 정보</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					isDeletable={false}
					createUrl={URI.ATTRIBUTE_TYPE_EDITOR}
					editUrl={URI.ATTRIBUTE_TYPE_EDITOR}
				/>
			</div>
		</Card>
	);
};

export default AttributeTypeListPage;
