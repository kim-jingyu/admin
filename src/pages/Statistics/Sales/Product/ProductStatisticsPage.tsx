import React, { useCallback, useState } from 'react';
import authClient from 'apis/auth';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import _ from 'lodash';
import { columns } from '../config';

enum SearchField {
	SALES = 'SALES',
	WISHLIST = 'WISHLIST',
	CART = 'CART',
	REVIEW = 'REVIEW',
}

enum SortBy {
	DESC = 'DESC',
	ASC = 'ASC',
}

const SORT_FIELD_OPTIONS = [
	{ label: '기본 (최신순)', value: '' },
	{ label: '판매량', value: SearchField.SALES },
	{ label: '찜 수', value: SearchField.WISHLIST },
	{ label: '장바구니 담기', value: SearchField.CART },
	{ label: '리뷰 수', value: SearchField.REVIEW },
];

const SORT_ORDER_OPTIONS = [
	{ label: '높은순 (내림차순)', value: SortBy.DESC },
	{ label: '낮은순 (오름차순)', value: SortBy.ASC },
];

interface FilterParams {
	page: number;
	limit: number;
	sellerName?: string;
	searchField?: SearchField;
	sortBy?: SortBy;
}

const ProductStatisticsPage = () => {
	const [sellerName, setSellerName] = useState<string>('');
	const [searchField, setSearchField] = useState<SearchField | ''>('');
	const [sortBy, setSortBy] = useState<SortBy>(SortBy.DESC);

	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const handleSearch = () => {
		setRefreshKey(_.uniqueId());
	};

	const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
		if (e.key === 'Enter') {
			handleSearch();
		}
	};

	const fetchData = useCallback(
		async (page: number = 1, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
					...(sellerName && { sellerName }),
				};

				if (searchField) {
					params.searchField = searchField as SearchField;
					params.sortBy = sortBy;
				}

				const response = await authClient.get('/statistics/products', { params });

				return {
					items: response.data.data.items,
					page: response.data.data.page,
					total: response.data.data.total,
				};
			} catch (e) {
				console.error('[fetchData] error', e);
				return voidPagingTableData;
			}
		},
		[sellerName, searchField, sortBy],
	);

	return (
		<Card>
			<div className="p-4 space-y-4">
				<PageTitle>상품별 매출 통계</PageTitle>

				<div className="flex flex-col md:flex-row gap-3 items-end md:items-center bg-gray-50 p-3 rounded-lg border border-gray-100">
					<div className="flex flex-col gap-1 w-full md:w-auto">
						<label className="text-xs font-semibold text-gray-500">정렬 기준</label>
						<select
							className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 min-w-[140px]"
							value={searchField}
							onChange={(e) => setSearchField(e.target.value as SearchField | '')}
						>
							{SORT_FIELD_OPTIONS.map((opt) => (
								<option
									key={opt.label}
									value={opt.value}
								>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="flex flex-col gap-1 w-full md:w-auto">
						<label className="text-xs font-semibold text-gray-500">정렬 순서</label>
						<select
							className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 min-w-[120px] disabled:bg-gray-100 disabled:text-gray-400"
							value={sortBy}
							onChange={(e) => setSortBy(e.target.value as SortBy)}
							disabled={!searchField}
						>
							{SORT_ORDER_OPTIONS.map((opt) => (
								<option
									key={opt.label}
									value={opt.value}
								>
									{opt.label}
								</option>
							))}
						</select>
					</div>

					<div className="flex flex-col gap-1 flex-1 w-full">
						<label className="text-xs font-semibold text-gray-500">판매자명</label>
						<input
							type="text"
							placeholder="판매자 이름을 입력하세요"
							className="border border-gray-300 rounded px-3 py-2 text-sm focus:outline-none focus:border-indigo-500 w-full"
							value={sellerName}
							onChange={(e) => setSellerName(e.target.value)}
							onKeyDown={handleKeyDown}
						/>
					</div>

					<button
						onClick={handleSearch}
						className="bg-indigo-600 hover:bg-indigo-700 text-white px-5 py-2 rounded text-sm font-medium transition-colors h-[38px] w-full md:w-auto shrink-0"
					>
						검색
					</button>
				</div>

				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columns}
					isCrudable={false}
					windowSize={30}
				/>
			</div>
		</Card>
	);
};

export default ProductStatisticsPage;
