import React, { useState } from 'react';
import Card from '../../components/Card';
import PageTitle from '../../components/Title/Page';
import PagingTable from '../../components/Table/Paging';
import authClient from '../../apis/axios/auth';
import { voidPagingTableData } from '../../components/Table/Paging/helper';
import { AxiosError } from 'axios';
import _ from 'lodash';
import { useNavigate } from 'react-router-dom';
import { URI } from '../../common/path';
import { popUpBannerColumns } from './bannerConfig';
import Button from '../../components/Form/Button';
import IconButton from '../../components/Form/Button/Icon';
import { toast } from 'react-toastify';

const PopUpBannerListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = { page, limit };
			const response = await authClient.get('/pop-up-banners', { params });
			const data = response.data.data;
			return {
				items: data.items,
				page: data.page || page,
				total: data.total,
			};
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
			}
			return voidPagingTableData;
		}
	};

	const columnInfosWithTask = [
		{
			field: 'edit',
			label: '수정',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.POP_UP_BANNER_EDITOR}/${row.popUpBannerId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: 'delete',
			label: '삭제',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={async () => {
						await onDelete(Number(row.popUpBannerId));
					}}
				>
					<div className="text-xs">삭제</div>
				</IconButton>
			),
		},
		...popUpBannerColumns,
	];

	const onDelete = async (popUpBannerId: number) => {
		try {
			await authClient.delete(`pop-up-banners/${popUpBannerId}`);
			toast.success('팝업 배너가 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.message);
			}
		}
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>팝업 배너 목록</PageTitle>

				<div className="overflow-auto flex pb-2 space-x-2 justify-end items-end">
					<div className="flex space-x-2">
						<Button onButtonClicked={() => navigate(URI.POP_UP_BANNER_EDITOR)}>팝업 배너 등록</Button>
					</div>
				</div>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
				/>
			</div>
		</Card>
	);
};

export default PopUpBannerListPage;
