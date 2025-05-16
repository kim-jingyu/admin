import React, { useEffect, useState, useCallback, useMemo } from "react";
import PagingTable, { PagingTableData } from "components/Table/Paging";
import { isNil, isEmpty, debounce, isEqual } from "lodash";
import Select from "components/Form/Select";
import RangeDatePicker from "components/Form/Datepicker/Range";
import ToggleSearchInput from "components/Form/Input/ToggleSearch";
import { useLocation, useSearchParams } from "react-router-dom";
import IconButton from "components/Form/Button/Icon";
import excelIcon from "assets/logo/excel.png";
import SpinnerMedium from "components/Spinner/Medium";
import moment from "moment";
import { Column, RowInfo } from "components/Table/Simple";
import { randomString } from "utils/math";
import authClient from "apis/auth";

interface FilterOption {
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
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
	additionalParams?:Record<string, any>
	customFetchPagingData?: (page: number, limit: number, params: any) => Promise<PagingTableData>;
}

const createRowInfo = (): RowInfo => ({
	rowStyle: () => ({} as React.CSSProperties),
	rowClassNames: () => "",
});

export default function GeneralTaskList({
	columns,
	fetchDataUrl = "",
	customFetchData,
	filters = [],
	rangePickerOptions = [],
	excelDownloadUrl,
	excelFileName = "download.xlsx",
	children,
	randomKeyExternal = "",
	windowSize = 20,
	isStickyFirstCol = true,
	showSearchInput = true,
	customFetchPagingData,
	additionalParams = {},
}: GeneralTaskListProps) {
	
	const [searchParams, setSearchParams] = useSearchParams();
	const [filterParams, setFilterParams] = useState<Record<string, any>>({}); // Initialize with empty object
	const [isReady, setIsReady] = useState(false);
	const [randomKey, setRandomKey] = useState(randomString());
	const [searchText, setSearchText] = useState(searchParams.get("search_text") ?? "");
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

	const initialize = useCallback(async () => {
		if (!filters || filters.length === 0) {
			setIsReady(true);
			setFilterSelections({});
			setFilterParams({}); // Ensure initial fetch with empty params
			return;
		}

		const fetchPromises = filters
			.filter((f) => f.fetchItems)
			.map((f) =>
				f.fetchItems!().then((items) => {
					return { field: f.field, items: items || [] };
				})
			);
		const results = await Promise.all(fetchPromises);
		setFilterSelections((prev) => {
			const newSelections = { ...prev };
			results.forEach(({ field, items }) => {
				if (!newSelections[field]?.selected) {
					newSelections[field] = {
						items,
						selected: items[0] || { name: "선택 없음", value: "" },
					};
				} else {
					newSelections[field] = {
						...newSelections[field],
						items,
					};
				}
			});
			return newSelections;
		});
		setIsReady(true);
	}, [filters]);

	useEffect(() => {
		setIsFirstFetch(true);
		initialize();
	}, [initialize]);

	// Debounce randomKey updates
	const debouncedSetRandomKey = useMemo(
		() =>
			debounce(() => {
				setRandomKey(randomString());
			}, 300),
		[]
	);

	useEffect(() => {
		if (!isReady) return;

		const params = {
			...(searchText && { searchText }),
			...Object.fromEntries(
				Object.entries(filterSelections)
					.filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== "")
					.map(([field, value]) => [field, value.selected.value])
			),
			...(dateRange &&
				dateRangeField && {
				searchAtField: dateRangeField,
				searchAtStart: dateRange[0],
				searchAtEnd: dateRange[1],
			}),
		};

		setFilterParams((prev) => {
			if (!isEqual(prev, params)) {
				return params;
			}
			return prev;
		});
	}, [searchText, filterSelections, dateRange, dateRangeField, isReady, stableRangePickerOptions]);

	useEffect(() => {
		debouncedSetRandomKey();
		return () => debouncedSetRandomKey.cancel();
	}, [filterParams, debouncedSetRandomKey]);

	useEffect(() => {
		if (randomKeyExternal) {
			setRandomKey(randomKeyExternal);
		}
	}, [randomKeyExternal]);

	useEffect(() => {
		setSearchParams(searchText ? { search_text: searchText } : {});
	}, [searchText, setSearchParams]);

	const handleFilterChange = useCallback(
		(field: string) => (item: any) => {
			setFilterSelections((prev) => {
				const newSelections = { ...prev };
				newSelections[field] = { ...newSelections[field], selected: item };
				return newSelections;
			});
		},
		[]
	);

	const handleDateRangeChange = useCallback((range: [Date, Date]) => {
		if (range.some((date) => isNil(date))) return;
		setDateRange([moment(range[0]).format("YYYY-MM-DD"), moment(range[1]).format("YYYY-MM-DD")]);
	}, []);

	const handleDateRangeFieldChange = useCallback(
		(option: string) => {
			const field = stableRangePickerOptions.find((opt) => opt.label === option)?.field;
			setDateRangeField(field || null);
		},
		[stableRangePickerOptions]
	);

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			if (customFetchPagingData) {
				return await customFetchPagingData(page, limit, filterParams);
			}
			const params = { 
				page,
				limit,
				...filterParams,
				...(location.pathname === '/product/all-version' 
					? (isFirstFetch ? additionalParams : {})
					: additionalParams
				),
			};

			const stringParams = Object.entries(params).reduce((acc, [key, value]) => ({
				...acc,
				[key]: String(value)
			}), {});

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
				console.error("[fetchData] error:", error);
				return { items: [], page: 1, total: 0 };
			}
		},
		[fetchDataUrl, filterParams, customFetchPagingData, customFetchData, additionalParams, location.pathname, isFirstFetch]
	);

	const handleExcelDownload = useCallback(() => {
		if (!excelDownloadUrl) return;

		const params = {
			...(searchText && { searchText }),
			...Object.fromEntries(
				Object.entries(filterSelections)
					.filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== "")
					.map(([field, value]) => [field, value.selected.value])
			),
			...(dateRange &&
				dateRangeField && {
				searchAtField: dateRangeField,
				searchAtStart: dateRange[0],
				searchAtEnd: dateRange[1],
			}),
			...(location.pathname === '/product/all-version' 
				? (isFirstFetch ? additionalParams : {})
				: additionalParams
			),
		};

		const stringParams = Object.entries(params).reduce((acc, [key, value]) => ({
			...acc,
			[key]: String(value)
		}), {});

		downloadXlsx(excelDownloadUrl, stringParams, excelFileName);
	}, [excelDownloadUrl, searchText, filterSelections, dateRange, dateRangeField, additionalParams, excelFileName, location.pathname, isFirstFetch]);

	const downloadXlsx = async (url, params, fileName = "download.xlsx") => {
		try {
			const ret = await authClient.get(url, { 
				params, 
				responseType: "blob",
				headers: {
					'Accept': 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
				}
			});
			const contentType = ret.headers['content-type'];
			const blob = new Blob([ret.data], {
				type: contentType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
			});
			const downloadUrl = window.URL.createObjectURL(blob);
			const link = document.createElement("a");
			link.href = downloadUrl;
			link.download = fileName;
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.URL.revokeObjectURL(downloadUrl);
		} catch (error) {
			console.error("[downloadXlsx] error:", error);
			alert("엑셀 파일 다운로드에 실패했습니다.");
		}
	};

	if (!isReady) return <SpinnerMedium />;
	
	const windowWidth = window.innerWidth;

	return (
		<div className="px-2">
			<div className="overflow-auto">
				<div className="flex pb-2 space-x-2 justify-between items-end">
					<div className="flex space-x-2">
						{filters.map((filter) => (
							<Select
								key={`${filter.field}`}
								upperLabel={filter.label}
								items={filterSelections[filter.field]?.items || memoizedFilterItems[filter.field] || []}
								selectedItem={filterSelections[filter.field]?.selected}
								onChange={handleFilterChange(filter.field)}
							/>
						))}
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
									onToggle={(isUp, value) => setSearchText(isUp ? "" : value)}
									placeholder="검색어 입력"
								/>
							</div>
						)}
					</div>
					<div className="flex space-x-2">
						{children}
						{excelDownloadUrl && (
							<IconButton onButtonClicked={handleExcelDownload}>
								<img src={excelIcon} alt="excel" className="size-5" />
							</IconButton>
						)}
					</div>
				</div>
			</div>
			<PagingTable
				fetchData={fetchData}
				columns={columns}
				rowInfo={createRowInfo()}
				disableSort
				windowSize={windowSize}
				isStickyFirstCol={isStickyFirstCol && windowWidth > 640}
				refreshKey={randomKey}
			/>
		</div>
	);
}