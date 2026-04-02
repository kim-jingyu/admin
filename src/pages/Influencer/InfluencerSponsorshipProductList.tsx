import React, { useCallback, useEffect, useMemo, useState } from 'react';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import authClient from 'apis/axios/auth';
import PagingTable from 'components/Table/Paging';
import _, { isEmpty, isEqual, isNil } from 'lodash';
import _, { isEmpty, isEqual, isNil } from 'lodash';
import Button from 'components/Form/Button';
import { randomString } from 'utils/math';
import Checkbox from 'components/Form/Checkbox';
import SpinnerMedium from 'components/Spinner/Medium';
import { ChevronDown, ChevronUp, Search } from 'lucide-react';
import { AxiosError } from 'axios';
import Modal from '../../components/Modal';
import Input from '../../components/Form/Input';
import GeneralTaskList from '../../containers/Task/GeneralTaskList';
import { YearMonthPicker } from '../../utils/components/YearMonth';
import { formatYearMonth } from '../../utils/date';
import Select from '../../components/Form/Select';
import type { SelectItem } from '../../components/Form/Select';
import RangeDatePicker from '../../components/Form/Datepicker/Range';
import ToggleSearchInput from '../../components/Form/Input/ToggleSearch';
import IconButton from '../../components/Form/Button/Icon';
import excelIcon from '../../assets/logo/excel.png';
import moment from 'moment/moment';
import { Link, useSearchParams } from 'react-router-dom';
import { Tooltip } from 'react-tooltip';
import { getInfluencerShipmentStatusLabel, getOrderItemStatusLabel } from '../../common/labels';
import { STORE_DOMAIN } from '../../common/config';

interface FilterOption {
	placeholder?: string;
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	type?: string;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
	placeholder?: string;
	label: string;
	field: string;
	items?: Array<{ name: string; value: any }>;
	type?: string;
	fetchItems?: () => Promise<Array<{ name: string; value: any }>>;
}

const InfluencerSponsorshipProductList = () => {
	// Input filter states
	const [inputFilters, setInputFilters] = useState({
		influencerId: '',
		recipientName: '',
		trackingNumber: '',
	});

	// Debounced search filters state
	const [searchFilters, setSearchFilters] = useState({
		influencerId: '',
		recipientName: '',
		trackingNumber: '',
	});

	// Refresh key to trigger table refresh
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [selectedRowKeys, setSelectedRowKeys] = useState<string[]>([]);
	const [allRowKeys, setAllRowKeys] = useState<string[]>([]);
	const [isAllSelected, setIsAllSelected] = useState(false);
	const [isSavingOne, setIsSavingOne] = useState(false);
	const [updateModal, setUpdateModal] = useState(false);
	const [updateForm, setUpdateForm] = useState({
		recipientName: '',
		recipientHuriName: '',
		phoneNumber: '',
		shippingAddress: '',
		shippingAddressDetail: '',
		shippingAddressZipCode: '',
	});
	const [filterSelections, setFilterSelections] = useState<Record<string, any>>({});
	const [dateRange, setDateRange] = useState<[string, string] | null>(null);
	const [dateRangeField, setDateRangeField] = useState<string | null>(null);
	const [searchParams, setSearchParams] = useSearchParams();
	const [searchText, setSearchText] = useState(searchParams.get('search_text') ?? '');
	const [filterParams, setFilterParams] = useState<Record<string, any>>({});
	const [pageItems, setPageItems] = useState<any[]>([]);
	/** true: 송장 없는 행은 influencerId 기준 묶음 선택 / false: 협찬상품(행) 단위 선택 */
	const [groupSelectionByInfluencer, setGroupSelectionByInfluencer] = useState(true);
	const [statusToUpdate, setStatusToUpdate] = useState<SelectItem | null>(null);
	const [helpPanelOpen, setHelpPanelOpen] = useState(false);

	// Debounce inputFilters to update searchFilters and refreshKey
	useEffect(() => {
		const handler = setTimeout(() => {
			setSearchFilters(inputFilters);
			setRefreshKey(_.uniqueId());
		}, 400);
		return () => clearTimeout(handler);
	}, [inputFilters]);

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
	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [filterParams, searchText, dateRange]);

	const updateUrlParams = useCallback(
		(params: Record<string, any>) => {
			const newSearchParams = new URLSearchParams();
	const updateUrlParams = useCallback(
		(params: Record<string, any>) => {
			const newSearchParams = new URLSearchParams();

			// 검색 텍스트
			if (params.searchText) {
				newSearchParams.set('search_text', params.searchText);
			}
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
			setSearchParams(newSearchParams);
		},
		[setSearchParams],
	);

	/** 송장(운송장번호)이 있는 row — 행 단위(influencerShipmentId)로만 선택 */
	const hasRowTracking = (row: any) => {
		const t = row?.trackingNumber;
		return t != null && String(t).trim() !== '';
	};

	const getRowKey = (row: any) => `${row.influencerShipmentId}:${row.influencerShipmentItemId ?? ''}`;

	const selectedShipmentIds = useMemo(
		() => Array.from(new Set(pageItems.filter((r) => selectedRowKeys.includes(getRowKey(r))).map((r) => r.influencerShipmentId))),
		[pageItems, selectedRowKeys],
	);

	const selectedShipmentItemIds = useMemo(
		() => Array.from(new Set(pageItems.filter((r) => selectedRowKeys.includes(getRowKey(r))).map((r) => r.influencerShipmentItemId))),
		[pageItems, selectedRowKeys],
	);

	/**
	 * 송장 없는 row들만 같은 influencerId끼리 묶어 row key 집합으로 토글.
	 * 송장 있는 row, 또는 행 단위 모드에서는 해당 행의 row key 하나만.
	 */
	const getToggleRowKeysForRow = useCallback(
		(row: any) => {
			if (!groupSelectionByInfluencer || hasRowTracking(row)) return [getRowKey(row)];
			return pageItems.filter((r) => r.influencerId === row.influencerId && !hasRowTracking(r)).map((r) => getRowKey(r));
		},
		[pageItems, groupSelectionByInfluencer],
	);

	const isRowChecked = (row: any) => {
		const rowKeys = getToggleRowKeysForRow(row);
		if (rowKeys.length === 0) return false;
		return rowKeys.every((key) => selectedRowKeys.includes(key));
	};

	// Table columns definition as required by PagingTable
	const columns = [
		{
			field: 'checkbox',
			label: '선택',
			visible: true,
			render: (value: any, field: string, row: any) => (
				<div className="flex space-x-1.5 items-center">
					<Checkbox
						checked={isRowChecked(row)}
						onChange={(checked) => onCheckboxChanged(checked, row)}
					/>
				</div>
			),
		},
		{ field: 'influencerShipmentId', label: '배송ID', visible: true, creatable: false, editable: false },
		{ field: 'influencerShipmentItemId', label: '협찬상품ID', visible: true, creatable: false, editable: false },
		{ field: 'influencerId', label: '인플루언서ID', visible: true, creatable: false, editable: false },
		{
			field: 'productBusinessId',
			label: '상품ID',
			visible: true,
			render: (value, field, row) => {
				const url = STORE_DOMAIN + '/product/' + value;
				return (
					<Link
						to={url}
						target="_blank"
						className="inline-block text-rose-600 px-6 py-2 rounded transition"
					>
						{`${row.productId} (${row.productBusinessId})`}
					</Link>
				);
			},
		},
		{ field: 'sellerName', label: '판매자', visible: true, creatable: false, editable: false },
		{ field: 'productName', label: '상품 이름', visible: true, creatable: false, editable: false },
		{
			field: 'attributes',
			label: '상품 옵션',
			visible: true,
			render: (value: any, field: string, row: any) => (
				<span>
					{row.attributes
						.sort((v1, v2) => v1.typeName.localeCompare(v2.typeName))
						.map((attr: any) => `${attr.valueName}`)
						.join('/')}
				</span>
			),
		},
		{
			field: 'optionText',
			label: '옵션텍스트',
			visible: true,
			render: (value, field, row) => {
				const raw = row.optionText;
				if (raw == null) return '-';
				const text = String(raw);
				const needsEllipsis = text.length > 15;
				const display = needsEllipsis ? `${text.slice(0, 15)}...` : text;
				if (!needsEllipsis) {
					return <span>{display}</span>;
				}
				const anchorClass = `optxt-${row.influencerShipmentId}-${row.influencerShipmentItemId ?? ''}`.replace(/[^a-zA-Z0-9_-]/g, '_');
				return (
					<>
						<div className={`${anchorClass} inline-block max-w-full cursor-help`}>{display}</div>
						<Tooltip
							className="z-50 !max-w-md"
							anchorSelect={`.${anchorClass}`}
							place="top"
							variant="light"
							border="1px solid #cccccc"
							delayShow={150}
						>
							<div className="max-w-sm break-words whitespace-pre-wrap text-left text-sm leading-relaxed">
								{text}
							</div>
						</Tooltip>
					</>
				);
			},
		},
		{
			field: 'influencerShipmentStatus',
			label: '상태',
			visible: true,
			creatable: false,
			editable: false,
			render: (value, field, row) =>
				getInfluencerShipmentStatusLabel(row.influencerShipmentItemStatus ?? row.influencerShipmentStatus ?? value) || '',
		},
		{ field: 'recipientName', label: '수령인(한자)', visible: true, creatable: false, editable: false },
		{ field: 'recipientHuriName', label: '수령인(후리가나)', visible: true, creatable: false, editable: false },
		{ field: 'phoneNumber', label: '연락처', visible: true, creatable: false, editable: false },
		{ field: 'shippingAddress', label: '주소', visible: true, creatable: false, editable: false },
		{ field: 'shippingAddressDetail', label: '상세주소', visible: true, creatable: false, editable: false },
		{ field: 'shippingAddressZipCode', label: '우편번호', visible: true, creatable: false, editable: false },
		{ field: 'quantity', label: '수량', visible: true, creatable: false, editable: false },
		{ field: 'shippingCompanyType', label: '택배사타입', visible: true, creatable: false, editable: false },
		{ field: 'shippingCompany', label: '택배사', visible: true, creatable: false, editable: false },
		{ field: 'trackingNumber', label: '운송장번호', visible: true, creatable: false, editable: false },
		{ field: 'deliveredAt', label: '배송완료일', visible: true, creatable: false, editable: false },
		{ field: 'createdAt', label: '생성일', visible: true, creatable: false, editable: false },
	];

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

	const influencerShipmentStatusOptions = useMemo<SelectItem[]>(
		() => [
			{ name: '대기 중', data: 'PENDING' },
			{ name: '상품 준비 중', data: 'PREPARING' },
			{ name: '배송 중', data: 'SHIPPED' },
			{ name: '배송 완료', data: 'DELIVERED' },
			{ name: '배송 실패', data: 'DELIVERY_FAILED' },
			{ name: '반품 요청', data: 'RETURN_REQUESTED' },
		],
		[],
	);

	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);
	const rangePickerOptions = useMemo(
		() => [
			{ label: '모든 날짜', field: '' },
			{ label: '주문일', field: 'created_at' },
		],
		[],
	);

	const onCheckboxChanged = useCallback(
		(checked: boolean, row: any) => {
			const rowKeysToToggle = getToggleRowKeysForRow(row);
			setSelectedRowKeys((prev) => {
				let newSelected: string[];
				if (checked) {
					const next = new Set(prev);
					rowKeysToToggle.forEach((key) => next.add(key));
					newSelected = Array.from(next);
				} else {
					const remove = new Set(rowKeysToToggle);
					newSelected = prev.filter((key) => !remove.has(key));
				}
				setIsAllSelected(newSelected.length === allRowKeys.length && allRowKeys.length > 0);
				return newSelected;
			});
		},
		[allRowKeys, getToggleRowKeysForRow],
	);

	const toggleAll = useCallback(
		(checked: boolean) => {
			setIsAllSelected(checked);
			setSelectedRowKeys(checked ? [...allRowKeys] : []);
		},
		[allRowKeys],
	);

	// Fetch data function for PagingTable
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
			const res = await authClient.get('/shipping/influencer-shipments', { params });
			// Assume the API returns { data: { items: [], total: number } }
			const items = res.data?.data?.items ?? [];
			setPageItems(items);
			const rowKeys = items.map((item: any) => getRowKey(item));
			setAllRowKeys((prev) => (JSON.stringify(prev) === JSON.stringify(rowKeys) ? prev : rowKeys));
			return {
				items,
				page,
				total: res.data?.data.total || 0,
			};
		} catch (err) {
			toast.error('데이터를 불러오는 데 실패했습니다.');
			setPageItems([]);
			setAllRowKeys([]);
			return { items: [], page, total: 0 };
		}
	};

	const createTracxlogisOrder = async () => {
		if (!selectedRowKeys || selectedRowKeys.length === 0) return alert('배송 처리할 주문 건을 선택해주세요.');
		if (isSavingOne) return;

		const selectedRows = pageItems.filter((r) => selectedRowKeys.includes(getRowKey(r)));
		if (selectedRows.length === 0) {
			toast.error('선택한 항목을 현재 목록에서 찾을 수 없습니다. 목록을 새로고침한 뒤 다시 선택해 주세요.');
			return;
		}
		const influencerKeys = new Set(selectedRows.map((r) => r.influencerId));
		if (influencerKeys.size > 1) {
			toast.error('Tracxlogis 주문은 동일 인플루언서의 배송만 한 번에 선택할 수 있습니다.');
			return;
		}
		if (selectedShipmentItemIds.length === 0) return;

		setIsSavingOne(true);

		try {
			const response = await authClient.post(
				'/shipping/influencer/tracxlogis/sponsor-ship',
				{ influencerShipmentItemIds: selectedShipmentItemIds },
				{ timeout: 60000 },
			);
			const data = response.data.data;
			console.log(data);

			const byteCharacters = atob(data.pdf.replace(/\s/g, ''));
			const byteNumbers = new Array(byteCharacters.length);
			for (let i = 0; i < byteCharacters.length; i++) {
				byteNumbers[i] = byteCharacters.charCodeAt(i);
			}
			const byteArray = new Uint8Array(byteNumbers);

			const pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
			const downloadUrl = URL.createObjectURL(pdfBlob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = `송장출력지_${Date.now()}.pdf`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(downloadUrl);
			setRefreshKey(randomString());
		} catch (error) {
			if (error instanceof AxiosError) {
				const msg = error.response?.data?.message ?? error.message;
				console.error('Tracxlogis 주문 및 송장 생성 실패:', error.stack);
				toast.error(typeof msg === 'string' ? msg : `Tracxlogis 주문 및 송장 생성 실패: ${error.message}`);
			} else if (error instanceof Error) {
				console.error('Tracxlogis 주문 및 송장 생성 실패:', error.stack);
				toast.error(`Tracxlogis 주문 및 송장 생성 실패: ${error.message}`);
			}
		} finally {
			setIsSavingOne(false);
		}
	};

	const createTracxlogisOrderBySeller = async () => {
		if (!selectedRowKeys || selectedRowKeys.length === 0) return alert('배송 처리할 주문 건을 선택해주세요.');
		if (isSavingOne) return;

		const selectedRows = pageItems.filter((r) => selectedRowKeys.includes(getRowKey(r)));
		if (selectedRows.length === 0) return toast.error('선택한 항목을 현재 목록에서 찾을 수 없습니다.');
		const influencerKeys = new Set(selectedRows.map((r) => r.influencerId));
		if (influencerKeys.size > 1) return toast.error('동일 인플루언서의 배송만 함께 선택할 수 있습니다.');

		const sellerIds = Array.from(new Set(selectedRows.map((r) => Number(r.sellerId)).filter((v) => !Number.isNaN(v))));
		if (sellerIds.length !== 1) {
			return toast.error('판매자별 송장 생성은 동일 판매자의 협찬상품만 선택해야 합니다.');
		}
		const itemIds = Array.from(new Set(selectedRows.map((r) => r.influencerShipmentItemId)));
		if (itemIds.length === 0) return toast.error('송장 생성할 협찬상품을 선택해주세요.');

		setIsSavingOne(true);
		try {
			const response = await authClient.post(
				'/shipping/influencer/tracxlogis/sponsor-ship',
				{ influencerShipmentItemIds: itemIds, sellerId: sellerIds[0] },
				{ timeout: 60000 },
			);
			const data = response.data.data;
			const byteCharacters = atob(data.pdf.replace(/\s/g, ''));
			const byteNumbers = new Array(byteCharacters.length);
			for (let i = 0; i < byteCharacters.length; i++) {
				byteNumbers[i] = byteCharacters.charCodeAt(i);
			}
			const byteArray = new Uint8Array(byteNumbers);
			const pdfBlob = new Blob([byteArray], { type: 'application/pdf' });
			const downloadUrl = URL.createObjectURL(pdfBlob);
			const link = document.createElement('a');
			link.href = downloadUrl;
			link.download = `송장출력지_${Date.now()}.pdf`;
			document.body.appendChild(link);
			link.click();
			link.remove();
			URL.revokeObjectURL(downloadUrl);
			setRefreshKey(randomString());
		} catch (error) {
			if (error instanceof AxiosError) {
				toast.error(error.response?.data?.message ?? error.message);
			}
		} finally {
			setIsSavingOne(false);
		}
	};

	const updateInfluencerShipmentStatus = async () => {
		const nextStatus = typeof statusToUpdate?.data === 'string' ? statusToUpdate.data : '';
		if (!nextStatus) return toast.error('변경할 상태를 선택해주세요.');
		if (!selectedShipmentItemIds || selectedShipmentItemIds.length === 0) return toast.error('상태를 변경할 협찬상품 건을 선택해주세요.');
		try {
			await authClient.patch('/shipping/influencer-shipments/status', {
				influencerShipmentItemIds: selectedShipmentItemIds,
				status: nextStatus,
			});
			toast.success(`선택된 협찬상품 상태를 ${getInfluencerShipmentStatusLabel(nextStatus) ?? statusToUpdate?.name}(으)로 변경했습니다.`);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.message ?? '상태 변경에 실패했습니다.');
			}
		}
	};

	const deleteInfluencerShipment = async () => {
		if (!selectedShipmentIds || selectedShipmentIds.length === 0) return toast.error('삭제할 주문 건을 선택해주세요.');
		if (selectedShipmentIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 삭제할 수 있습니다.');
		try {
			await authClient.delete('/shipping/' + selectedShipmentIds[0]);
			toast.success('주문이 성공적으로 삭제되었습니다.');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.message);
			}
		}
	};

	const updateInfluencerShipment = async () => {
		if (!selectedShipmentIds || selectedShipmentIds.length === 0) return toast.error('수정할 주문 건을 선택해주세요.');
		if (selectedShipmentIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 수정할 수 있습니다.');
		try {
			await authClient.put('/shipping/influencer-shipments/' + selectedShipmentIds[0], updateForm);
			toast.success('주문이 성공적으로 수정되었습니다.');
			setUpdateModal(false);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.message);
			}
		}
	};

	const openUpdateModal = () => {
		if (!selectedShipmentIds || selectedShipmentIds.length === 0) return toast.error('수정할 주문 건을 선택해주세요.');
		if (selectedShipmentIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 수정할 수 있습니다.');
		const id = selectedShipmentIds[0];
		if (!pageItems.some((item) => item.influencerShipmentId === id)) return toast.error('선택한 주문을 찾을 수 없습니다.');
		authClient
			.get('/shipping/influencer-shipments/' + id)
			.then((response) => {
				const data = response.data.data;
				setUpdateForm({
					recipientName: data.recipientName || '',
					recipientHuriName: data.recipientHuriName || '',
					phoneNumber: data.phoneNumber || '',
					shippingAddress: data.shippingAddress || '',
					shippingAddressDetail: data.shippingAddressDetail || '',
					shippingAddressZipCode: data.shippingAddressZipCode || '',
				});
				setUpdateModal(true);
			})
			.catch((error) => {
				if (error instanceof AxiosError) {
					toast.error(error.response?.data?.message || '주문 정보를 불러오는 데 실패했습니다.');
				}
			});
	};

	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		// if (downloadShippingCompanyType) {
		//     params.set("shippingCompanyType", downloadShippingCompanyType);
		// }
		return `/order-items/delivery/excel?${params.toString()}`;
	}, []);
	const downloadUrl = useMemo(() => {
		const params = new URLSearchParams();
		// if (downloadShippingCompanyType) {
		//     params.set("shippingCompanyType", downloadShippingCompanyType);
		// }
		return `/order-items/delivery/excel?${params.toString()}`;
	}, []);

	const stableRangePickerOptions = useMemo(() => rangePickerOptions, [rangePickerOptions]);
	const stableRangePickerOptions = useMemo(() => rangePickerOptions, [rangePickerOptions]);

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
	const memoizedFilterItems = useMemo(() => {
		const result: Record<string, Array<{ name: string; value: any }>> = {};
		filters.forEach((filter) => {
			if (filter.items) {
				result[filter.field] = filter.items;
			}
		});
		return result;
	}, [filters]);

	const handleDateRangeChange = useCallback((range: [Date, Date]) => {
		if (range.some((date) => isNil(date))) return;
		setDateRange([moment(range[0]).format('YYYY-MM-DD'), moment(range[1]).format('YYYY-MM-DD')]);
	}, []);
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
	const handleDateRangeFieldChange = useCallback(
		(option: string) => {
			const field = stableRangePickerOptions.find((opt) => opt.label === option)?.field;
			setDateRangeField(field || null);
		},
		[stableRangePickerOptions],
	);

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
		const stringParams = Object.entries(params).reduce(
			(acc, [key, value]) => ({
				...acc,
				[key]: String(value),
			}),
			{},
		);
		downloadXlsx('/shipping/influencer-shipments/excel', stringParams, 'influencer-shipments.xlsx');
	}, [searchText, filterSelections, dateRange]);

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

	return (
	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 협찬 상품 배송</PageTitle>
				<div className="mb-5">
					<button
						type="button"
						onClick={() => setHelpPanelOpen((open) => !open)}
						className="flex w-full items-center justify-between gap-2 rounded-lg border border-gray-200 bg-slate-50 px-3 py-2.5 text-left text-sm font-medium text-gray-800 transition hover:bg-slate-100"
						aria-expanded={helpPanelOpen}
					>
						<span>페이지 안내·버튼 설명 {helpPanelOpen ? '접기' : '펼치기'}</span>
						{helpPanelOpen ? (
							<ChevronUp className="h-4 w-4 shrink-0 text-gray-600" aria-hidden />
						) : (
							<ChevronDown className="h-4 w-4 shrink-0 text-gray-600" aria-hidden />
						)}
					</button>
					{helpPanelOpen && (
						<div className="mt-2 rounded-lg border border-gray-200 bg-slate-50 px-4 py-3 text-sm text-gray-700 leading-relaxed">
							<p className="font-medium text-gray-900 mb-2">이 페이지에서 할 수 있는 작업</p>
							<ul className="list-disc pl-5 space-y-1.5">
								<li>
									<span className="font-medium text-gray-800">검색·필터</span>: 위 입력란(인플루언서ID, 수령인, 운송장)과 상태·생성일·검색어로 목록을 좁힙니다. 조건은 URL에 반영됩니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">선택 방식</span>
									<ul className="list-[circle] pl-5 mt-1 space-y-0.5 text-gray-600">
										<li>
											<strong className="font-medium text-gray-800">인플루언서(송장 없음 묶음)</strong>: 송장이 없는 행은 같은 인플루언서 ID끼리 한꺼번에 선택·해제됩니다. 이미 송장이 있는 행은 항상 한 행씩만 선택됩니다.
										</li>
										<li>
											<strong className="font-medium text-gray-800">협찬상품 단위</strong>: 체크박스가 행(협찬상품) 하나씩만 동작합니다.
										</li>
									</ul>
								</li>
								<li>
									<span className="font-medium text-gray-800">상태 변경</span>: 선택한 협찬상품(행)들의 배송 상태를 일괄 변경합니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">Tracxlogis 주문 생성</span>:{' '}
									<strong className="text-gray-900">동일 인플루언서</strong>의 협찬상품만 함께 선택할 수 있습니다. 여러 판매자 상품이 섞여 있어도{' '}
									<strong className="text-gray-900">동일 배송지면 한 번의 송장</strong>으로 생성됩니다(배송지가 다르면 송장이 나뉩니다).
								</li>
								<li>
									<span className="font-medium text-gray-800">Tracxlogis 주문 생성(판매자별)</span>:{' '}
									<strong className="text-gray-900">같은 판매자</strong>의 협찬상품만 선택해야 합니다. 해당 판매자 계정 기준으로 송장이 발급됩니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">전체선택 / 전체선택 해제</span>: 현재 페이지에 로드된 행만 대상입니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">주문 삭제</span>: 배송 ID(헤더) <strong className="text-gray-900">한 건만</strong> 선택했을 때 해당 배송 건을 삭제합니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">주문 수정</span>: 배송 <strong className="text-gray-900">한 건</strong>만 선택한 뒤 수령인·주소·연락처를 수정합니다.
								</li>
								<li>
									<span className="font-medium text-gray-800">엑셀 아이콘</span>: 현재 검색·필터 조건에 맞는 목록을 스프레드시트로 받습니다.
								</li>
							</ul>
						</div>
					)}
				</div>
				<div className="mb-6">
					<div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm gap-3">
						<Search className="w-4 h-4 text-gray-400" />
						<input
							value={inputFilters.influencerId}
							onChange={(e) => setInputFilters((prev) => ({ ...prev, influencerId: e.target.value }))}
							placeholder="인플루언서ID"
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							value={inputFilters.recipientName}
							onChange={(e) => setInputFilters((prev) => ({ ...prev, recipientName: e.target.value }))}
							placeholder="수령인(한자)"
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							value={inputFilters.trackingNumber}
							onChange={(e) => setInputFilters((prev) => ({ ...prev, trackingNumber: e.target.value }))}
							placeholder="운송장번호"
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
					</div>
				</div>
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
						<div className="flex flex-col items-end gap-1">
							<div className="flex items-center gap-1 mr-1 text-xs text-gray-600">
								<span className="whitespace-nowrap">선택 방식</span>
								<div className="inline-flex rounded border border-gray-400 overflow-hidden">
									<button
										type="button"
										className={`px-2 py-1 ${groupSelectionByInfluencer ? 'bg-rose-400 text-white' : 'bg-white hover:bg-gray-50'}`}
										onClick={() => setGroupSelectionByInfluencer(true)}
									>
										인플루언서(송장 없음 묶음)
									</button>
									<button
										type="button"
										className={`px-2 py-1 border-l border-gray-400 ${!groupSelectionByInfluencer ? 'bg-rose-400 text-white' : 'bg-white hover:bg-gray-50'}`}
										onClick={() => setGroupSelectionByInfluencer(false)}
									>
										협찬상품 단위
									</button>
								</div>
							</div>
							<div className="flex items-center space-x-2">
								<div className="min-w-44">
									<Select
										upperLabel="상태 변경"
										items={influencerShipmentStatusOptions}
										selectedItem={statusToUpdate}
										onChange={(item) => setStatusToUpdate(item)}
									/>
								</div>
								<Button onButtonClicked={updateInfluencerShipmentStatus}>상태 변경</Button>
								<Button
									onButtonClicked={createTracxlogisOrder}
									disabled={isSavingOne}
								>
									{isSavingOne ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
								</Button>
								<Button
									onButtonClicked={createTracxlogisOrderBySeller}
									disabled={isSavingOne}
								>
									{isSavingOne ? <SpinnerMedium /> : 'Tracxlogis 주문 생성(판매자별)'}
								</Button>
								<Button onButtonClicked={() => toggleAll(!isAllSelected)}>{isAllSelected ? '전체선택 해제' : '전체선택'}</Button>
								<Button onButtonClicked={() => deleteInfluencerShipment()}>주문 삭제</Button>
								<Button onButtonClicked={() => openUpdateModal()}>주문 수정</Button>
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
				</div>
				<PagingTable
					columns={columns}
					fetchData={fetchData}
					additionalParams={searchFilters}
					refreshKey={refreshKey}
					windowSize={50}
				/>
			</div>
			{updateModal && (
				<Modal
					title={'주문 수정'}
					onClose={() => setUpdateModal(false)}
				>
					<div className="space-y-3">
						<Input
							label="수령인(한자)"
							value={updateForm.recipientName}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, recipientName: value }))}
						/>
						<Input
							label="수령인(후리가나)"
							value={updateForm.recipientHuriName}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, recipientHuriName: value }))}
						/>
						<Input
							label="연락처"
							value={updateForm.phoneNumber}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, phoneNumber: value }))}
						/>
						<Input
							label="주소"
							value={updateForm.shippingAddress}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, shippingAddress: value }))}
						/>
						<Input
							label="상세주소"
							value={updateForm.shippingAddressDetail}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, shippingAddressDetail: value }))}
						/>
						<Input
							label="우편번호"
							value={updateForm.shippingAddressZipCode}
							onChange={(value) => setUpdateForm((prev) => ({ ...prev, shippingAddressZipCode: value }))}
						/>
						<div className="flex justify-end space-x-2">
							<Button onButtonClicked={() => setUpdateModal(false)}>취소</Button>
							<Button onButtonClicked={() => updateInfluencerShipment()}>수정</Button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default InfluencerSponsorshipProductList;
