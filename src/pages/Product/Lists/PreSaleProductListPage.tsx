import Card from 'components/Card';
import PageTitle from '../../../components/Title/Page';
import React, { useCallback, useMemo, useState } from 'react';
import GeneralTaskList from '../../../containers/Task/GeneralTaskList';
import IconButton from '../../../components/Form/Button/Icon';
import { URI } from '../../../common/path';
import { influencerListColumns } from '../../Influencer/config';
import { useNavigate, useSearchParams } from 'react-router-dom';
import _, { isEmpty, isNil } from 'lodash';
import PagingTable from '../../../components/Table/Paging';
import authClient from '../../../apis/auth';
import { toast } from 'react-toastify';
import { YearMonthPicker } from '../../../utils/components/YearMonth';
import { formatYearMonth } from '../../../utils/date';
import Select from '../../../components/Form/Select';
import RangeDatePicker from '../../../components/Form/Datepicker/Range';
import ToggleSearchInput from '../../../components/Form/Input/ToggleSearch';
import Button from '../../../components/Form/Button';
import moment from 'moment';
import { preSaleProductColumns } from './config';

interface FilterOption {
	placeholder?: string;
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	type?: string;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
}

const PreSaleProductListPage = () => {
	const navigate = useNavigate();
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [searchFilters, setSearchFilters] = useState({});

	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);
	const [searchParams, setSearchParams] = useSearchParams();
	const [searchText, setSearchText] = useState(searchParams.get('search_text') ?? '');
	const [filterParams, setFilterParams] = useState<Record<string, any>>({});

	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const filters: FilterOption[] = useMemo(
		() => [
			{
				label: '상태',
				field: 'status',
				items: [
					{ name: '전체', value: '' },
					{ name: '대기 중', value: 'PENDING' },
					{ name: '상품 준비 중', value: 'PREPARING' },
					{ name: '배송 중', value: 'SHIPPED' },
					{ name: '배송 완료', value: 'DELIVERED' },
					{ name: '배송 실패', value: 'DELIVERY_FAILED' },
				],
			},
		],
		[],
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
						navigate(`${URI.PRE_SALE_PRODUCT_EDITOR}/${row.preSaleProductId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...preSaleProductColumns,
	];

	const fetchData = async (page: number, limit: number, filters?: any) => {
		try {
			const params = {
				page,
				limit,
				...filterParams,
				influencerId: filters?.influencerId || undefined,
				recipientName: filters?.recipientName || undefined,
				trackingNumber: filters?.trackingNumber || undefined,
			};
			// Remove undefined params
			Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
			const res = await authClient.get('/pre-sale-products', { params });
			// Assume the API returns { data: { items: [], total: number } }
			const ids = res.data.data.items.map((item) => item.influencerShipmentId);
			setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));
			return {
				items: res.data?.data.items || [],
				page,
				total: res.data?.data.total || 0,
			};
		} catch (err) {
			toast.error('데이터를 불러오는 데 실패했습니다.');
			return { items: [], page, total: 0 };
		}
	};

	const handleFilterChange = useCallback(
		(field: string) => (item: any) => {
			setFilterSelections((prev) => {
				const newSelections = { ...prev };
				newSelections[field] = { ...newSelections[field], selected: item };
				return newSelections;
			});
		},
		[],
	);

	const memoizedFilterItems = useMemo(() => {
		const result: Record<string, Array<{ name: string; value: any }>> = {};
		filters.forEach((filter) => {
			if (filter.items) {
				result[filter.field] = filter.items;
			}
		});
		return result;
	}, [filters]);

	const stableRangePickerOptions = useMemo(() => rangePickerOptions, [rangePickerOptions]);

	const handleDateRangeChange = useCallback((range: [Date, Date]) => {
		if (range.some((date) => isNil(date))) return;
		setDateRange([moment(range[0]).format('YYYY-MM-DD'), moment(range[1]).format('YYYY-MM-DD')]);
	}, []);

	const handleDateRangeFieldChange = useCallback(
		(option: string) => {
			const field = stableRangePickerOptions.find((opt) => opt.label === option)?.field;
			setDateRangeField(field || null);
		},
		[stableRangePickerOptions],
	);

	const toggleAll = useCallback(
		(checked: boolean) => {
			setIsAllSelected(checked);
			setSelectedIds(checked ? [...allItemIds] : []);
		},
		[allItemIds],
	);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>예약 상품 관리</PageTitle>

				<div className="overflow-auto">
					<div className="flex pb-2 space-x-2 justify-between items-end">
						<div className="flex space-x-2">
							{filters.map((filter) => {
								return (
									<div key={filter.field}>
										{filter.type === 'yearMonth' && (
											<YearMonthPicker
												upperLabel={filter.label}
												selectedDt={
													filterSelections[filter.field]?.selected?.value
														? new Date(filterSelections[filter.field].selected.value)
														: null
												}
												onDtChanged={(date) => {
													const formattedDate = formatYearMonth(date);
													handleFilterChange(filter.field)({
														value: formattedDate,
														name: formattedDate,
													});
												}}
												placeholderText={filter.placeholder}
											/>
										)}
										{filter.type !== 'yearMonth' && (
											<Select
												upperLabel={filter.label}
												items={filterSelections[filter.field]?.items || memoizedFilterItems[filter.field] || []}
												selectedItem={filterSelections[filter.field]?.selected}
												onChange={handleFilterChange(filter.field)}
											/>
										)}
									</div>
								);
							})}
							{stableRangePickerOptions.length > 0 && (
								<div className="z-50">
									<RangeDatePicker
										upperLabel="날짜"
										onRangeChanged={handleDateRangeChange}
										options={stableRangePickerOptions.map((opt) => opt.label)}
										hideRange={!dateRangeField}
										onOptionChanged={handleDateRangeFieldChange}
									/>
								</div>
							)}
							<div className="min-w-36">
								<ToggleSearchInput
									upperLabel="검색"
									upButtonLabel="적용"
									downButtonLabel="해제"
									initialValue={searchText}
									initialIsUp={isEmpty(searchText)}
									onToggle={(isUp, value) => setSearchText(isUp ? '' : value)}
									placeholder="검색어 입력"
								/>
							</div>
						</div>
						<div className="flex space-x-2">
							<Button onButtonClicked={() => navigate(URI.PRE_SALE_PRODUCT_EDITOR)}>예약 상품 등록</Button>
							<Button onButtonClicked={() => toggleAll(!isAllSelected)}>{isAllSelected ? '전체선택 해제' : '전체선택'}</Button>
						</div>
					</div>
				</div>

				<PagingTable
					columns={columnInfosWithTask}
					fetchData={fetchData}
					additionalParams={searchFilters}
					refreshKey={refreshKey}
					windowSize={50}
				/>
			</div>
		</Card>
	);
};

export default PreSaleProductListPage;
