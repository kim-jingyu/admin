import React, { useEffect, useState, useCallback, useMemo } from 'react';
import PagingTable, { PagingTableData } from 'components/Table/Paging';
import { isNil, isEmpty, debounce, isEqual } from 'lodash';
import Select from 'components/Form/Select';
import RangeDatePicker from 'components/Form/Datepicker/Range';
import ToggleSearchInput from 'components/Form/Input/ToggleSearch';
import { useLocation, useSearchParams } from 'react-router-dom';
import IconButton from 'components/Form/Button/Icon';
import excelIcon from 'assets/logo/excel.png';
import SpinnerMedium from 'components/Spinner/Medium';
import moment from 'moment';
import { Column, RowInfo } from 'components/Table/Simple';
import { randomString } from 'utils/math';
import authClient from 'apis/axios/auth';
import { YearMonthPicker } from 'utils/components/YearMonth';
import { formatYearMonth } from 'utils/date';

interface FilterOption {
	placeholder?: string;
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	type?: string;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
}

interface GeneralTaskListProps {
	columns: Column[];
	fetchDataUrl?: string;
	customFetchData?: (items: any[]) => any[];
	filters?: FilterOption[];
	rangePickerOptions?: Array<{ label: string; field: string }>;
	excelDownloadUrl?: string;
	excelFileName?: string;
	children?: React.ReactNode;
	randomKeyExternal?: string;
	windowSize?: number;
	isStickyFirstCol?: boolean;
	showSearchInput?: boolean;
	additionalParams?: Record<string, any>;
	customFetchPagingData?: (page: number, limit: number, params: any) => Promise<PagingTableData>;
	openDownloadModal?: () => void;
	triggerDownload?: boolean;
	onDownloadHandled?: () => void;
	preservePageOnRefresh?: boolean;
}

const createRowInfo = (): RowInfo => ({
	rowStyle: () => ({}) as React.CSSProperties,
	rowClassNames: () => '',
});

export default function GeneralTaskList({
	columns,
	fetchDataUrl = '',
	customFetchData,
	filters = [],
	rangePickerOptions = [],
	excelDownloadUrl,
	excelFileName = 'download.xlsx',
	children,
	randomKeyExternal = '',
	windowSize = 20,
	isStickyFirstCol = true,
	showSearchInput = true,
	customFetchPagingData,
	additionalParams = {},
	openDownloadModal,
	triggerDownload = false,
	onDownloadHandled,
	preservePageOnRefresh = false,
}: GeneralTaskListProps) {
	const [searchParams, setSearchParams] = useSearchParams();
	const [filterParams, setFilterParams] = useState<Record<string, any>>({});
	const [isReady, setIsReady] = useState(false);
	const [searchText, setSearchText] = useState(searchParams.get('search_text') ?? '');
	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);
	const location = useLocation();
	const [isFirstFetch, setIsFirstFetch] = useState(true);

	// Memoize rangePickerOptions to ensure stability
	const stableRangePickerOptions = useMemo(() => rangePickerOptions, [rangePickerOptions]);

	// Memoize filter items to ensure stable references
	const memoizedFilterItems = useMemo(() => {
		const result: Record<string, Array<{ name: string; value: any }>> = {};
		filters.forEach((filter) => {
			if (filter.items) {
				result[filter.field] = filter.items;
			}
		});
		return result;
	}, [filters]);

	const memoizedAddParams = useMemo(() => additionalParams, [JSON.stringify(additionalParams)]);

	// URL에서 필터 상태 복원
	const restoreFiltersFromUrl = useCallback(() => {
		const params = new URLSearchParams(location.search);
		const restoredFilters: Record<string, any> = {};

		filters.forEach((filter) => {
			const value = params.get(filter.field);
			if (value !== null) {
				restoredFilters[filter.field] = value;
			}
		});

		// 날짜 범위 복원
		const searchAtField = params.get('searchAtField');
		const searchAtStart = params.get('searchAtStart');
		const searchAtEnd = params.get('searchAtEnd');

		if (searchAtField && searchAtStart && searchAtEnd) {
			setDateRangeField(searchAtField);
			setDateRange([searchAtStart, searchAtEnd]);
		}

		return restoredFilters;
	}, [filters, location.search]);

	const initialize = useCallback(async () => {
		if (!filters || filters.length === 0) {
			setIsReady(true);
			setFilterSelections({});
			return;
		}

		try {
			const fetchPromises = filters
				.filter((f) => f.fetchItems)
				.map((f) =>
					f.fetchItems!().then((items) => {
						return { field: f.field, items: items || [] };
					}),
				);

			if (fetchPromises.length === 0) {
				setIsReady(true);
				return;
			}

			const results = await Promise.all(fetchPromises);
			const restoredFilters = restoreFiltersFromUrl();

			const newSelections: Record<string, any> = {};
			results.forEach(({ field, items }) => {
				// URL에서 복원된 값이 있는지 확인
				const restoredValue = restoredFilters[field];
				let selectedItem = items[0] || { name: '선택 없음', value: '' };

				if (restoredValue !== undefined) {
					const foundItem = items.find((item) => String(item.value) === String(restoredValue));
					if (foundItem) {
						selectedItem = foundItem;
					}
				}

				newSelections[field] = {
					items,
					selected: selectedItem,
				};
			});

			// 정적 필터 아이템들도 복원
			filters.forEach((filter) => {
				if (filter.items && !newSelections[filter.field]) {
					const restoredValue = restoredFilters[filter.field];
					let selectedItem = filter.items[0] || { name: '선택 없음', value: '' };

					if (restoredValue !== undefined) {
						const foundItem = filter.items.find((item) => String(item.value) === String(restoredValue));
						if (foundItem) {
							selectedItem = foundItem;
						}
					}

					newSelections[filter.field] = {
						items: filter.items,
						selected: selectedItem,
					};
				}
			});

			setFilterSelections(newSelections);
		} catch (error) {
			console.error('[GeneralTaskList] Failed to initialize filters:', error);
		} finally {
			setIsReady(true);
		}
	}, [filters, restoreFiltersFromUrl]);

	useEffect(() => {
		initialize();
	}, [initialize]);

	useEffect(() => {
		if (triggerDownload) {
			handleExcelDownload();
			onDownloadHandled?.();
		}
	}, [triggerDownload]);

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			if (!isReady) return { items: [], page: 1, total: 0 };

			if (customFetchPagingData) {
				return await customFetchPagingData(page, limit, filterParams);
			}

			const params = {
				page,
				limit,
				...filterParams,
				...memoizedAddParams,
				...(location.pathname === '/product/all-version' ? (isFirstFetch ? memoizedAddParams : {}) : memoizedAddParams),
			};

			try {
				const response = await authClient.get(fetchDataUrl, { params });

				if (!response.data.success) {
					return { items: [], page: 1, total: 0 };
				}

				if (customFetchData) {
					response.data.data.items = customFetchData(response.data.data.items);
				}

				if (isFirstFetch) {
					setIsFirstFetch(false);
				}
				return response.data.data;
			} catch (error) {
				console.error('[fetchData] error:', error);
				return { items: [], page: 1, total: 0 };
			}
		},
		[fetchDataUrl, customFetchPagingData, customFetchData, location.pathname, isReady, filterParams, memoizedAddParams],
	);

	// URL 쿼리 파라미터 업데이트
	const updateUrlParams = useCallback(
		(params: Record<string, any>) => {
			const newSearchParams = new URLSearchParams();

			// 검색 텍스트
			if (params.searchText) {
				newSearchParams.set('search_text', params.searchText);
			}

			// 필터 파라미터들
			Object.entries(params).forEach(([key, value]) => {
				if (key !== 'searchText' && value !== null && value !== undefined && value !== '') {
					newSearchParams.set(key, String(value));
				}
			});

			setSearchParams(newSearchParams);
		},
		[setSearchParams],
	);

	// Update filterParams only when necessary
	useEffect(() => {
		if (!isReady) return;

		const params = {
			...(searchText && { searchText }),
			...Object.fromEntries(
				Object.entries(filterSelections)
					.filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== '')
					.map(([field, value]) => [field, value.selected.value]),
			),
			...(dateRange &&
				dateRangeField && {
					searchAtField: dateRangeField,
					searchAtStart: dateRange[0],
					searchAtEnd: dateRange[1],
				}),
			...memoizedAddParams,
		};

		// Only update filterParams if it has changed
		setFilterParams((prev) => {
			if (!isEqual(prev, params)) {
				updateUrlParams(params);
				return params;
			}
			return prev;
		});
	}, [searchText, filterSelections, dateRange, dateRangeField, isReady, updateUrlParams, memoizedAddParams]);

	// Reset isFirstFetch when additionalParams changes
	useEffect(() => {
		if (!isReady) return;
		setIsFirstFetch(true);
	}, [additionalParams, isReady]);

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

	const handleExcelDownload = useCallback(() => {
		if (!excelDownloadUrl) return;
		// 상품목록 페이지에서만 활성화/상품재고 포함
		const isProductListPage = location.pathname === '/product/lists';
		const params = {
			...(searchText && { searchText }),
			...Object.fromEntries(
				Object.entries(filterSelections)
					.filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== '')
					.map(([field, value]) => [field, value.selected.value]),
			),
			...(dateRange &&
				dateRangeField && {
					searchAtField: dateRangeField,
					searchAtStart: dateRange[0],
					searchAtEnd: dateRange[1],
				}),
			...(location.pathname === '/product/all-version' ? (isFirstFetch ? additionalParams : {}) : additionalParams),
			...(isProductListPage && { includeDisplayAndSoldOut: true }),
		};

		const stringParams = Object.entries(params).reduce(
			(acc, [key, value]) => ({
				...acc,
				[key]: String(value),
			}),
			{},
		);
		downloadXlsx(excelDownloadUrl, stringParams, excelFileName);
	}, [excelDownloadUrl, searchText, filterSelections, dateRange, dateRangeField, additionalParams, excelFileName, location.pathname, isFirstFetch]);

	const downloadXlsx = async (url, params, fileName = 'download.xlsx') => {
		try {
			const ret = await authClient.get(url, {
				params,
				timeout: 0,
				responseType: 'blob',
				headers: {
					Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
				},
			});
			const contentType = ret.headers['content-type'];
			const blob = new Blob([ret.data], {
				type: contentType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			});
			const downloadUrl = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.URL.revokeObjectURL(downloadUrl);
		} catch (error) {
			console.error('[downloadXlsx] error:', error);
			alert('엑셀 파일 다운로드에 실패했습니다.');
		}
	};

	if (!isReady) {
		return (
			<div className="flex justify-center items-center h-32">
				<SpinnerMedium />
			</div>
		);
	}

	const windowWidth = window.innerWidth;

	return (
		<div className="px-2">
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
						{showSearchInput && (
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
						)}
					</div>
					<div className="flex space-x-2">
						{children}
						{excelDownloadUrl && (
							<IconButton onButtonClicked={openDownloadModal ? openDownloadModal : handleExcelDownload}>
								<img
									src={excelIcon}
									alt="excel"
									className="size-5"
								/>
							</IconButton>
						)}
					</div>
				</div>
			</div>
			<PagingTable
				key={`paging-table-${JSON.stringify(filterParams)}`}
				fetchData={fetchData}
				columns={columns}
				rowInfo={createRowInfo()}
				disableSort
				windowSize={windowSize}
				isStickyFirstCol={isStickyFirstCol && windowWidth > 640}
				refreshKey={`${randomKeyExternal}-${JSON.stringify(filterParams)}`}
				additionalParams={memoizedAddParams}
				preservePageOnRefresh={preservePageOnRefresh}
			/>
		</div>
	);
}
