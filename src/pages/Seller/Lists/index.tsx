import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import IconButton from 'components/Form/Button/Icon';
import Select from 'components/Form/Select';
import { SellerSearchSelect } from 'components/Search/seller-search';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import { URI } from 'common/path';
import _ from 'lodash';
import React, { useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { sellerListColumns } from './config';

interface FilterParams {
	status?: string;
	searchText?: string;
	page: number;
	limit: number;
}

const SellerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const [selectedStatus, setSelectedStatus] = useState<{ name: string; value: string }>({ name: '모두', value: '' });
	const [searchText, setSearchText] = useState('');
	const [selectedSeller, setSelectedSeller] = useState<any | null>(null);

	const statusOptions = [
		{ name: '모두', value: '' },
		{ name: '승인대기', value: 'PENDING' },
		{ name: '승인거절', value: 'REJECTED' },
		{ name: '활성화된 스토어', value: 'ACTIVE' },
		{ name: '숨김 스토어', value: 'BLIND' },
	];

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};
				if (selectedStatus?.value) params.status = selectedStatus.value;
				if (searchText.trim()) params.searchText = searchText.trim();
				const ret = await authClient.get(`/sellers`, { params });
				return {
					items: ret.data.data.items,
					page: ret.data.data.page,
					total: ret.data.data.total,
				};
			} catch (e) {
				console.error('[fetchData] error', e);
				return voidPagingTableData;
			}
		},
		[selectedStatus, searchText],
	);

	const columnInfosWithTask = [
		{
			field: 'task',
			label: '작업',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`/seller/${row.sellerId}/profile/editor`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: 'translationTask',
			label: '작업',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.SELLER_TRANSLATION_EDITOR}/${row.sellerId}`);
					}}
				>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		{
			field: 'select',
			label: '상세',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`/seller/${row.sellerId}/profile`);
					}}
				>
					<div className="text-xs">상세보기</div>
				</IconButton>
			),
		},
		...sellerListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>판매자목록</PageTitle>
				<div className="mb-3 space-y-3">
					<div className="w-full">
						<SellerSearchSelect
							upperLabel="셀러 검색"
							placeholder="셀러명을 입력하세요"
							selectedSeller={selectedSeller}
							onSellerChange={(seller) => {
								setSelectedSeller(seller ?? null);
								setSearchText(seller ? String(seller.sellerId) : '');
								setRefreshKey(_.uniqueId());
							}}
						/>
					</div>
					<div className="flex flex-wrap items-end justify-between gap-3">
						<div className="w-44">
							<Select
								upperLabel="상태"
								items={statusOptions}
								selectedItem={selectedStatus}
								onChange={(item: any) => {
									setSelectedStatus(item);
									setRefreshKey(_.uniqueId());
								}}
							/>
						</div>
						<Button onButtonClicked={() => navigate(URI.SELLER_EDITOR)}>판매자 등록</Button>
					</div>
				</div>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isEditable={false}
					isDeletable={false}
					windowSize={30}
				/>
			</div>
		</Card>
	);
};

export default SellerList;
