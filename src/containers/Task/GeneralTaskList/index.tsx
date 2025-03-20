import authClient from "apis/auth";
import excelIcon from "assets/logo/excel.png";
import IconButton from "components/Form/Button/Icon";
import RangeDatePicker from "components/Form/Datepicker/Range";
import ToggleSearchInput from "components/Form/Input/ToggleSearch";
import Select from "components/Form/Select";
import SpinnerMedium from "components/Spinner/Medium";
import PagingTable from "components/Table/Paging";
import { Column, RowInfo } from "components/Table/Simple";
import { isEmpty, isNil } from "lodash";
import moment from "moment";
import React, { useCallback, useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import { randomString } from "utils/math";

interface FilterOption {
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
}

interface GeneralTaskListProps {
	columns: Column[];
	fetchDataUrl: string;
	filters?: FilterOption[];
	rangePickerOptions?: Array<{ label: string; field: string }>;
	excelDownloadUrl?: string;
	excelFileName?: string;
	children?: React.ReactNode;
	randomKeyExternal?: string;
	windowSize?: number;
	isStickyFirstCol?: boolean;
}

const createRowInfo = (): RowInfo => ({
	rowStyle: () => ({} as React.CSSProperties),
	rowClassNames: () => "",
});

export default function GeneralTaskList({
	columns,
	fetchDataUrl,
	filters = [],
	rangePickerOptions = [],
	excelDownloadUrl,
	excelFileName = "download.xlsx",
	children,
	randomKeyExternal = "",
	windowSize = 20,
	isStickyFirstCol = true,
}: GeneralTaskListProps) {
	const [searchParams, setSearchParams] = useSearchParams();
	const [filterParams, setFilterParams] = useState<Record<string, any> | null>(null);
	const [isReady, setIsReady] = useState(false);
	const [randomKey, setRandomKey] = useState(randomString());
	const [searchText, setSearchText] = useState(searchParams.get("search_text") ?? "");
	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);

	const initialize = useCallback(async () => {
		const fetchPromises = filters.filter((f) => f.fetchItems).map((f) => f.fetchItems!().then((items) => ({ field: f.field, items: items || [] })));

		const results = await Promise.all(fetchPromises);
		const initialSelections = Object.fromEntries(
			results.map(({ field, items }) => [field, { items, selected: items[0] || { name: "선택 없음", value: "" } }])
		);
		setFilterSelections((prev) => ({ ...prev, ...initialSelections }));
		setIsReady(true);
	}, [filters]);

	useEffect(() => {
		initialize();
	}, [initialize]);

	useEffect(() => {
		if (!isReady || (rangePickerOptions.length > 0 && !dateRange)) return;

		const params: Record<string, any> = {
			...(searchText && { search_text: searchText }),
			...Object.fromEntries(
				Object.entries(filterSelections)
					.filter(([, value]) => !isNil(value.selected?.value))
					.map(([field, value]) => [field, value.selected.value])
			),
			...(dateRange &&
				dateRangeField && {
					[`${dateRangeField}_start`]: dateRange[0],
					[`${dateRangeField}_end`]: dateRange[1],
				}),
		};

		setFilterParams(params);
		setRandomKey(randomString()); // filterParams가 변경될 때마다 새로고침
	}, [searchText, filterSelections, dateRange, dateRangeField, isReady, rangePickerOptions.length]);

	useEffect(() => {
		setRandomKey(randomKeyExternal);
	}, [randomKeyExternal]);

	useEffect(() => {
		setSearchParams(searchText ? { search_text: searchText } : {});
	}, [searchText, setSearchParams]);

	const handleFilterChange = useCallback(
		(field: string) => (item: any) => {
			setFilterSelections((prev) => ({
				...prev,
				[field]: { ...prev[field], selected: item },
			}));
		},
		[]
	);

	const handleDateRangeChange = useCallback((range: [Date, Date]) => {
		if (range.some((date) => isNil(date))) return;
		setDateRange([moment(range[0]).format("YYYY-MM-DD"), moment(range[1]).format("YYYY-MM-DD")]);
	}, []);

	const handleDateRangeFieldChange = useCallback(
		(option: string) => {
			const field = rangePickerOptions.find((opt) => opt.label === option)?.field;
			setDateRangeField(field || null);
		},
		[rangePickerOptions]
	);

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			if (!filterParams) return { items: [], page: 1, total: 0 };

			const params = { page, limit, ...filterParams };
			try {
				const response = await authClient.get(fetchDataUrl, { params });
				if (!response.data.success) {
					return { items: [], page: 1, total: 0 };
				}
				return response.data.data;
			} catch (error) {
				console.error("[fetchData] error:", error);
				return { items: [], page: 1, total: 0 };
			}
		},
		[fetchDataUrl, filterParams]
	);

	const handleExcelDownload = useCallback(() => {
		if (!excelDownloadUrl || !filterParams) return;
		downloadXlsx(excelDownloadUrl, filterParams, excelFileName);
	}, [excelDownloadUrl, filterParams, excelFileName]);

	const downloadXlsx = async (url, params, fileName = "download.xlsx") => {
		const ret = await authClient.get(url, { params, responseType: "blob" });
		const blob = new Blob([ret.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
		const downloadUrl = window.URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = downloadUrl;
		link.download = fileName; // 다운로드할 파일 이름 설정
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.URL.revokeObjectURL(downloadUrl);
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
								key={filter.field}
								upperLabel={filter.label}
								items={filterSelections[filter.field]?.items || filter.items || []}
								selectedItem={filterSelections[filter.field]?.selected}
								onChange={handleFilterChange(filter.field)}
								saveSelectedItems
							/>
						))}
						{rangePickerOptions.length > 0 && (
							<div className="z-50">
								<RangeDatePicker
									upperLabel="날짜"
									onRangeChanged={handleDateRangeChange}
									options={rangePickerOptions.map((opt) => opt.label)}
									hideRange={!dateRangeField}
									onOptionChanged={handleDateRangeFieldChange}
									saveSelectedDts
									saveOption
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
								onToggle={(isUp, value) => setSearchText(isUp ? "" : value)}
								placeholder="검색어 입력"
							/>
						</div>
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
