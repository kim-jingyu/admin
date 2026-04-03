import Card from 'components/Card';
import PageTitle from '../../../components/Title/Page';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import GeneralTaskList from '../../../containers/Task/GeneralTaskList';
import IconButton from '../../../components/Form/Button/Icon';
import { URI } from '../../../common/path';
import { influencerListColumns } from '../../Influencer/config';
import { useNavigate, useSearchParams } from 'react-router-dom';
import _, { isEmpty, isEqual, isNil } from 'lodash';
import PagingTable from '../../../components/Table/Paging';
import authClient from '../../../apis/axios/auth';
import { toast } from 'react-toastify';
import { YearMonthPicker } from '../../../utils/components/YearMonth';
import { formatYearMonth } from '../../../utils/date';
import Select from '../../../components/Form/Select';
import RangeDatePicker from '../../../components/Form/Datepicker/Range';
import ToggleSearchInput from '../../../components/Form/Input/ToggleSearch';
import Button from '../../../components/Form/Button';
import moment from 'moment';
import { preSaleProductColumns } from './config';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';
import excelIcon from '../../../assets/logo/excel.png';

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

	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);
	const [searchParams, setSearchParams] = useSearchParams();
	const [searchText, setSearchText] = useState(searchParams.get('search_text') ?? '');
	const [filterParams, setFilterParams] = useState<Record<string, any>>({});
	const [deletePreSaleProductPrompt, setDeletePreSaleProductPrompt] = useState(false);
	const [deleteTarget, setDeleteTarget] = useState<any>(null);

	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '예약 시작 날짜', field: 'reserve_start_date' },
			{ label: '예약 종료 날짜', field: 'reserve_end_date' },
		],
		[],
	);

	const filters: FilterOption[] = useMemo(
		() => [
			{
				label: '승인 상태',
				field: 'approvalStatus',
				items: [
					{ name: '전체', value: '' },
					{ name: '승인 대기', value: 'APPROVAL_PENDING' },
					{ name: '승인 거절', value: 'APPROVAL_REJECTED' },
					{ name: '승인됨', value: 'APPROVED' },
				],
			},
			{
				label: '판매 상태',
				field: 'status',
				items: [
					{ name: '전체', value: '' },
					{ name: '판매 대기', value: 'PENDING' },
					{ name: '판매중', value: 'ACTIVE' },
					{ name: '판매 종료', value: 'ENDED' },
				],
			},
		],
		[],
	);

	const columnInfosWithTask = [
		{
			field: 'edit',
			label: '수정',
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
		{
			field: 'delete',
			label: '삭제',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={async () => {
						await onDelete(row.preSaleProductId);
					}}
				>
					<div className="text-xs">삭제</div>
				</IconButton>
			),
		},
		...preSaleProductColumns,
	];

	useEffect(() => {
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
		};

		// Only update filterParams if it has changed
		setFilterParams((prev) => {
			if (!isEqual(prev, params)) {
				updateUrlParams(params);
				return params;
			}
			return prev;
		});
	}, [searchText, filterSelections, dateRange, dateRangeField]);

	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [filterParams, searchText, dateRange]);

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

	const onDelete = async (preSaleProductId: string) => {
		setDeletePreSaleProductPrompt(true);
		setDeleteTarget(Number(preSaleProductId));
		return false;
	};

	const deletePreSaleProduct = async () => {
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/pre-sale-products/${deleteTarget}`);
			toast.success('예약 상품이 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onDelete] error', e);
			toast.error('예약 상품 삭제에 실패했습니다');
		} finally {
			setDeletePreSaleProductPrompt(false);
			setDeleteTarget(null);
		}
	};

	/** API(SearchPreSaleProductRequest)는 판매 상태를 `statusList`로 받음 — UI 필터는 `status` 단일값 */
	const listSearchParams = useMemo(() => {
		const base: Record<string, any> = { ...filterParams };
		const saleStatus = filterParams.status;
		if (saleStatus !== undefined && saleStatus !== null && String(saleStatus).trim() !== '') {
			delete base.status;
			base.statusList = [saleStatus];
		}
		return base;
	}, [filterParams]);

	const handleExcelDownload = useCallback(async () => {
		try {
			const params = { ...listSearchParams };
			Object.keys(params).forEach((key) => {
				if (params[key] === undefined || params[key] === '') delete params[key];
			});
			const res = await authClient.get('/pre-sale-products/excel', {
				params,
				timeout: 0,
				responseType: 'blob',
				headers: { Accept: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' },
			});
			const contentType = res.headers['content-type'];
			const blob = new Blob([res.data], {
				type: contentType || 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
			});
			const downloadUrl = window.URL.createObjectURL(blob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = 'pre-sale-products.xlsx';
			document.body.appendChild(link);
			link.click();
			link.remove();
			window.URL.revokeObjectURL(downloadUrl);
			toast.success('엑셀 다운로드가 완료되었습니다.');
		} catch (err) {
			console.error('[handleExcelDownload] error', err);
			toast.error('엑셀 다운로드에 실패했습니다.');
		}
	}, [listSearchParams]);

	const fetchData = async (page: number, limit: number, filters?: any) => {
		try {
			const params = {
				page,
				limit,
				...listSearchParams,
			};
			Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
			const res = await authClient.get('/pre-sale-products', { params });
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
						<div className="flex space-x-2 items-center">
							<Button onButtonClicked={() => navigate(URI.PRE_SALE_PRODUCT_EDITOR)}>예약 상품 등록</Button>
							<IconButton onButtonClicked={handleExcelDownload}>
								<img
									src={excelIcon}
									alt="엑셀 다운로드"
									className="size-5"
								/>
							</IconButton>
						</div>
					</div>
				</div>

				<PagingTable
					columns={columnInfosWithTask}
					fetchData={fetchData}
					additionalParams={searchFilters}
					refreshKey={refreshKey}
					windowSize={20}
				/>
			</div>

			{deletePreSaleProductPrompt && (
				<ConfirmModal
					phrase={'삭제'}
					onClose={() => setDeletePreSaleProductPrompt(false)}
					onConfirm={deletePreSaleProduct}
				></ConfirmModal>
			)}
		</Card>
	);
};

export default PreSaleProductListPage;
