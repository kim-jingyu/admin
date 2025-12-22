import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import { redeliveryColumns } from './config';
import IconButton from '../../../components/Form/Button/Icon';
import _, { isEmpty, isEqual, isNil } from 'lodash';
import { useSearchParams } from 'react-router-dom';
import authClient from '../../../apis/auth';
import excelIcon from '../../../assets/logo/excel.png';
import PagingTable from '../../../components/Table/Paging';
import { toast } from 'react-toastify';
import RangeDatePicker from '../../../components/Form/Datepicker/Range';
import ToggleSearchInput from '../../../components/Form/Input/ToggleSearch';
import moment from 'moment';
import { HttpStatusCode } from 'axios';
import { YearMonthPicker } from '../../../utils/components/YearMonth';
import { formatYearMonth } from '../../../utils/date';
import Select from '../../../components/Form/Select';
import Modal from '../../../components/Modal';
import { RedeliveryStatus, redeliveryStatusActionMap, redeliveryToKoMap } from '../../../common/enums';

interface FilterOption {
	placeholder?: string;
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	type?: string;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
}

const RedeliveryList = () => {
	const [searchParams, setSearchParams] = useSearchParams();
	const [searchText, setSearchText] = useState(searchParams.get('search_text') ?? '');
	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);
	const [filterParams, setFilterParams] = useState<Record<string, any>>({});
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [showDetailModal, setShowDetailModal] = useState(false);
	const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);

	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [filterParams, searchText, dateRange]);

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

	const filters: FilterOption[] = useMemo(
		() => [
			{
				label: '상태',
				field: 'status',
				items: [
					{ name: '전체', value: '' },
					{ name: '재배송 요청', value: 'REDELIVERY_REQUESTED' },
					{ name: '재배송 준비중', value: 'REDELIVERY_PREPARING' },
					{ name: '재배송 중', value: 'REDELIVERY_SHIPPED' },
					{ name: '재배송 완료', value: 'REDELIVERY_DELIVERED' },
					{ name: '재배송 구매 확정', value: 'REDELIVERY_CONFIRMED' },
				],
			},
		],
		[],
	);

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

	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const stableRangePickerOptions = useMemo(() => rangePickerOptions, [rangePickerOptions]);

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

	const handleExcelDownload = useCallback(() => {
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

		const stringParams = Object.entries(params).reduce(
			(acc, [key, value]) => ({
				...acc,
				[key]: String(value),
			}),
			{},
		);
		downloadXlsx('/shipping/influencer-shipments/excel', stringParams, 'influencer-shipments.xlsx');
	}, [searchText, filterSelections, dateRange]);

	const openDetailModal = useCallback(async (row: any) => {
		setSelectedDetailItem(row);
		setShowDetailModal(true);
	}, []);

	const columnInfosWithTask = useMemo(
		() => [
			{
				field: 'detail',
				label: '상세보기',
				visible: true,
				render: (_value: any, _field: string, row: any) => (
					<div className="flex items-center space-x-1.5">
						<IconButton
							paddingClassName="px-2 py-1"
							onButtonClicked={() => openDetailModal(row)}
						>
							<div className="text-xs">상세보기</div>
						</IconButton>
					</div>
				),
				align: 'center' as const,
			},
			...redeliveryColumns,
		],
		[openDetailModal],
	);

	const fetchData = async (page: number, limit: number, filters?: any) => {
		try {
			const params = {
				page,
				limit,
				...filterParams,
			};
			Object.keys(params).forEach((key) => params[key] === undefined && delete params[key]);
			const res = await authClient.get('/redelivery-items', { params });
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

	const handleAdminAction = useCallback(async (status: RedeliveryStatus, redeliveryItemId: number) => {
		try {
			const response = await authClient.patch(`/redelivery-items/${redeliveryItemId}`, { status });

			if (response.status === HttpStatusCode.Ok) {
				toast.success(response.data.message);
				setRefreshKey(Date.now().toString());
				setShowDetailModal(false);
			}
		} catch (err) {
			console.error('[OrderListPage] Admin action failed:', err);
			alert('처리에 실패했습니다.');
		}
	}, []);

	const getAvailableAdminActions = useCallback((status: RedeliveryStatus): RedeliveryStatus => redeliveryStatusActionMap[status], []);

	const renderAdminActionButtons = useCallback(
		(selectedDetailItem: any) => {
			const nextStatus = getAvailableAdminActions(selectedDetailItem.status);
			if (!nextStatus) return null;
			return (
				<div className="flex flex-wrap items-center gap-2 mt-4">
					<button
						key={nextStatus}
						className={`px-3 py-1 rounded text-white ${nextStatus === RedeliveryStatus.CONFIRMED ? 'bg-green-500' : 'bg-blue-500'}`}
						onClick={() => handleAdminAction(nextStatus, selectedDetailItem.redeliveryItemId)}
					>
						{redeliveryToKoMap[nextStatus]} 처리
					</button>
				</div>
			);
		},
		[getAvailableAdminActions, handleAdminAction],
	);

	return (
		<Card>
			<div className="p-4">
				<PageTitle>재배송 주문 목록</PageTitle>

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
							<IconButton onButtonClicked={handleExcelDownload}>
								<img
									src={excelIcon}
									alt="excel"
									className="size-5"
								/>
							</IconButton>
						</div>
					</div>
				</div>
				<PagingTable
					columns={columnInfosWithTask}
					fetchData={fetchData}
					refreshKey={refreshKey}
					windowSize={50}
				/>
			</div>

			{showDetailModal && selectedDetailItem && (
				<Modal
					title="재배송 상세 내역"
					onClose={() => setShowDetailModal(false)}
				>
					<div className="p-4 space-y-4 text-sm">
						{/* 주요 ID 정보 */}
						<div className="grid grid-cols-2 gap-2">
							<p>
								<span className="font-semibold text-gray-500">재배송 ID:</span> {selectedDetailItem.redeliveryItemId}
							</p>
							<p>
								<span className="font-semibold text-gray-500">원 주문 아이템 ID:</span> {selectedDetailItem.orderItemId}
							</p>
							<p>
								<span className="font-semibold text-gray-500">판매자 ID:</span> {selectedDetailItem.sellerId}
							</p>
							<p>
								<span className="font-semibold text-gray-500">상품 ID:</span> {selectedDetailItem.productId}
							</p>
						</div>
						<hr />
						{/* 배송지 정보 (엔티티 필드 기반) */}
						<div className="space-y-2">
							<p className="font-bold text-blue-600">수령인 정보</p>
							<p>
								<span className="font-semibold">성함:</span> {selectedDetailItem.recipientName}
								{selectedDetailItem.recipientHuriName && ` (${selectedDetailItem.recipientHuriName})`}
							</p>
							<p>
								<span className="font-semibold">연락처:</span> {selectedDetailItem.phoneNumber}
							</p>
							<p>
								<span className="font-semibold">주소:</span> [{selectedDetailItem.shippingAddressZipCode}]{' '}
								{selectedDetailItem.shippingAddress} {selectedDetailItem.shippingAddressDetail}
							</p>
						</div>
						<hr />
						{/* 상품 및 상태 정보 */}
						<div className="space-y-2">
							<p>
								<span className="font-semibold">현재 상태:</span>
								<span className="ml-2 px-2 py-1 bg-gray-100 rounded text-xs">
									{redeliveryToKoMap[selectedDetailItem.status] || selectedDetailItem.status}
								</span>
							</p>
							<p>
								<span className="font-semibold">재배송 수량:</span> {selectedDetailItem.quantity}개
							</p>
							<p>
								<span className="font-semibold">택배사:</span> {selectedDetailItem.shippingCompany || '-'}
								<span className="ml-1 text-gray-400 text-xs">({selectedDetailItem.shippingCompanyType})</span>
							</p>
							<p>
								<span className="font-semibold">운송장 번호:</span> {selectedDetailItem.trackingNumber || '미등록'}
							</p>
							{selectedDetailItem.deliveredAt && (
								<p>
									<span className="font-semibold">배송 완료일:</span> {new Date(selectedDetailItem.deliveredAt).toLocaleString()}
								</p>
							)}
						</div>

						<hr />

						{renderAdminActionButtons(selectedDetailItem)}
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default RedeliveryList;
