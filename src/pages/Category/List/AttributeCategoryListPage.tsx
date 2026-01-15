import React, { useState } from 'react';
import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import { attributeCategoryColumns } from './config';
import _ from 'lodash';
import PagingTable from '../../../components/Table/Paging';
import authClient from '../../../apis/auth';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { voidPagingTableData } from '../../../components/Table/Paging/helper';
import { URI } from '../../../common/path';

const AttributeCategoryListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};

			const response = await authClient.get('/attributes/categories', { params });
			const data = response.data.data;
			return {
				items: data.items,
				page: data.page || page || 1,
				total: data.total,
			};
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response.data?.data?.message || e.message);
				return voidPagingTableData;
			}
		}
	};

	const deleteAttributeCategory = async (data: any) => {
		try {
			await authClient.delete(`/attributes/category/${data.attributeCategoryId}`);
			setRefreshKey(_.uniqueId());
			return true;
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response.data?.data?.message || e.message);
				return false;
			}
		}
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>속성 카테고리 목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={attributeCategoryColumns}
					windowSize={20}
					isCrudable={true}
					isEditable={true}
					isDeletable={true}
					createUrl={URI.ATTRIBUTE_CATEGORY_EDITOR}
					editUrl={URI.ATTRIBUTE_CATEGORY_EDITOR}
					onDelete={deleteAttributeCategory}
				></PagingTable>
			</div>
		</Card>
	);
};

export default AttributeCategoryListPage;
