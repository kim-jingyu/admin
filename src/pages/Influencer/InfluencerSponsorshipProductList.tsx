import React, {useCallback, useEffect, useMemo, useState} from 'react';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import authClient from 'apis/auth';
import PagingTable from 'components/Table/Paging';
import _, {isEmpty, isEqual, isNil} from 'lodash';
import Button from 'components/Form/Button';
import { randomString } from 'utils/math';
import Checkbox from 'components/Form/Checkbox';
import SpinnerMedium from 'components/Spinner/Medium';
import { Search } from 'lucide-react';
import {AxiosError} from "axios";
import Modal from "../../components/Modal";
import Input from "../../components/Form/Input";
import GeneralTaskList from "../../containers/Task/GeneralTaskList";
import {YearMonthPicker} from "../../utils/components/YearMonth";
import {formatYearMonth} from "../../utils/date";
import Select from "../../components/Form/Select";
import RangeDatePicker from "../../components/Form/Datepicker/Range";
import ToggleSearchInput from "../../components/Form/Input/ToggleSearch";
import IconButton from "../../components/Form/Button/Icon";
import excelIcon from "../../assets/logo/excel.png";
import moment from "moment/moment";
import {Link, useSearchParams} from "react-router-dom";
import {getInfluencerShipmentStatusLabel, getOrderItemStatusLabel} from "../../common/labels";
import {STORE_DOMAIN} from "../../common/config";


interface FilterOption {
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
	const [selectedIds, setSelectedIds] = useState<number[]>([]);
	const [allItemIds, setAllItemIds] = useState<number[]>([]);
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
    const [searchText, setSearchText] = useState(searchParams.get("search_text") ?? "");
    const [filterParams, setFilterParams] = useState<Record<string, any>>({});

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
                    .filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== "")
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
                newSearchParams.set("search_text", params.searchText);
            }

            // 필터 파라미터들
            Object.entries(params).forEach(([key, value]) => {
                if (key !== "searchText" && value !== null && value !== undefined && value !== "") {
                    newSearchParams.set(key, String(value));
                }
            });

            setSearchParams(newSearchParams);
        },
        [setSearchParams],
    );

	// Table columns definition as required by PagingTable
	const columns = [
		{
			field: 'checkbox',
			label: '선택',
			visible: true,
			render: (value: any, field: string, row: any) => (
				<div className="flex space-x-1.5 items-center">
					<Checkbox
						checked={selectedIds.includes(row.influencerShipmentId)}
						onChange={(checked) => onCheckboxChanged(checked, row.influencerShipmentId)}
					/>
				</div>
			),
		},
		{ field: 'influencerShipmentId', label: '배송 ID', visible: true, creatable: false, editable: false },
		{ field: 'influencerShipmentItemId', label: '협찬상품 ID', visible: true, creatable: false, editable: false },
		{ field: 'influencerId', label: '인플루언서ID', visible: true, creatable: false, editable: false },
        {
            field: 'productBusinessId',
            label: '상품ID',
            visible: true,
            render: (value, field, row) => {
                const url = STORE_DOMAIN + "/product/" + value;
                return (
                    <Link to={url} target="_blank" className="inline-block text-rose-600 px-6 py-2 rounded transition">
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
                    {row.attributes.sort((v1, v2) => v1.typeName.localeCompare(v2.typeName)).map((attr: any) => `${attr.valueName}`).join('/')}
                </span>
            ),
        },
        { field: 'influencerShipmentStatus', label: '상태', visible: true, creatable: false, editable: false, render: (value) => getInfluencerShipmentStatusLabel(value) || "" },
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
                label: "상태",
                field: "status",
                items: [
                    { name: "전체", value: "" },
                    { name: "대기 중", value: "PENDING" },
                    { name: "상품 준비 중", value: "PREPARING" },
                    { name: "배송 중", value: "SHIPPED" },
                    { name: "배송 완료", value: "DELIVERED" },
                    { name: "배송 실패", value: "DELIVERY_FAILED" },
                ],
            },
        ],
        [],
    );

    const rangePickerOptions = useMemo(
        () => [
            { label: "모든 날짜", field: "" },
            { label: "주문일", field: "created_at" },
        ],
        []
    );

	const onCheckboxChanged = useCallback(
		(checked: boolean, id: number) => {
			setSelectedIds((prev) => {
				const newSelected = checked ? (prev.includes(id) ? prev : [...prev, id]) : prev.filter((i) => i !== id);
				setIsAllSelected(newSelected.length === allItemIds.length && allItemIds.length > 0);
				return newSelected;
			});
		},
		[allItemIds],
	);

	const toggleAll = useCallback(
		(checked: boolean) => {
			setIsAllSelected(checked);
			setSelectedIds(checked ? [...allItemIds] : []);
		},
		[allItemIds],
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
			const ids = [...new Set(res.data.data.items.map((item: { influencerShipmentId: number }) => item.influencerShipmentId))];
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

	const createTracxlogisOrder = async () => {
		if (!selectedIds || selectedIds.length === 0) return alert('배송 처리할 주문 건을 선택해주세요.');
		if (isSavingOne) return;
		setIsSavingOne(true);

		try {
			const response = await authClient.post(
				'/shipping/influencer/tracxlogis/sponsor-ship',
				{ influencerShipmentIds: selectedIds },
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
			if (error instanceof Error) {
				console.error('Tracxlogis 주문 및 송장 생성 실패:', error.stack);
				toast.error(`Tracxlogis 주문 및 송장 생성 실패: ${error.message}`);
			}
		} finally {
			setIsSavingOne(false);
		}
	};

    const deleteInfluencerShipment = async () => {
        if (!selectedIds || selectedIds.length === 0) return toast.error('삭제할 주문 건을 선택해주세요.');
        if (selectedIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 삭제할 수 있습니다.');
        try {
            await authClient.delete('/shipping/' + selectedIds[0]);
            toast.success('주문이 성공적으로 삭제되었습니다.');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            if (e instanceof AxiosError) {
                toast.error(e.response?.data?.message);
            }
        }
    }

    const updateInfluencerShipment = async () => {
        if (!selectedIds || selectedIds.length === 0) return toast.error('수정할 주문 건을 선택해주세요.');
        if (selectedIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 수정할 수 있습니다.');
        try {
            await authClient.put('/shipping/influencer-shipments/' + selectedIds[0], updateForm);
            toast.success('주문이 성공적으로 수정되었습니다.');
            setUpdateModal(false);
            setRefreshKey(_.uniqueId());
        } catch (e) {
            if (e instanceof AxiosError) {
                toast.error(e.response?.data?.message);
            }
        }
    }

    const openUpdateModal = () => {
        if (!selectedIds || selectedIds.length === 0) return toast.error('수정할 주문 건을 선택해주세요.');
        if (selectedIds.length > 1) return toast.error('인플루언서 협찬 상품 배송은 한 번에 하나씩만 수정할 수 있습니다.');
        const id = selectedIds[0];
        if (!allItemIds.includes(id)) return toast.error('선택한 주문을 찾을 수 없습니다.');
        authClient.get('/shipping/influencer-shipments/' + id)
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
        setDateRange([moment(range[0]).format("YYYY-MM-DD"), moment(range[1]).format("YYYY-MM-DD")]);
    }, []);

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
                    .filter(([, value]) => !isNil(value.selected?.value) && value.selected.value !== "")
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

    const downloadXlsx = async (url, params, fileName = "download.xlsx") => {
        try {
            const ret = await authClient.get(url, {
                params,
                timeout: 0,
                responseType: "blob",
                headers: {
                    Accept: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
                },
            });
            const contentType = ret.headers["content-type"];
            const blob = new Blob([ret.data], {
                type: contentType || "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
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

    return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 협찬 상품 배송</PageTitle>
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
                                        {filter.type === "yearMonth" && (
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
                                        {filter.type !== "yearMonth" && (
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
                                    onToggle={(isUp, value) => setSearchText(isUp ? "" : value)}
                                    placeholder="검색어 입력"
                                />
                            </div>
                        </div>
                        <div className="flex space-x-2">
                            <Button
                                onButtonClicked={createTracxlogisOrder}
                                disabled={isSavingOne}
                            >
                                {isSavingOne ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
                            </Button>
                            <Button onButtonClicked={() => toggleAll(!isAllSelected)}>{isAllSelected ? '전체선택 해제' : '전체선택'}</Button>
                            <Button onButtonClicked={() => deleteInfluencerShipment()}>주문 삭제</Button>
                            <Button onButtonClicked={() => openUpdateModal()}>주문 수정</Button>
                            <IconButton onButtonClicked={handleExcelDownload}>
                                <img src={excelIcon} alt="excel" className="size-5" />
                            </IconButton>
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
                <Modal title={'주문 수정'} onClose={() => setUpdateModal(false)}>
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
                            <Button
                                onButtonClicked={() => updateInfluencerShipment()}
                            >
                                수정
                            </Button>
                        </div>
                    </div>
                </Modal>
            )}
		</Card>
	);
};

export default InfluencerSponsorshipProductList;
