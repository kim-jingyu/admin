import React, {useCallback, useEffect, useState} from "react";
import Card from "../../components/Card";
import PageTitle from "../../components/Title/Page";
import { toast } from "react-toastify";
import authClient from "../../apis/auth";
import PagingTable from "../../components/Table/Paging";
import _ from "lodash";
import Button from "../../components/Form/Button";
import {randomString} from "../../utils/math";
import Checkbox from "../../components/Form/Checkbox";
import SpinnerMedium from "../../components/Spinner/Medium";

const InfluencerSponsorshipProductList = () => {
    // Input filter states
    const [inputFilters, setInputFilters] = useState({
        influencerId: "",
        recipientName: "",
        trackingNumber: "",
    });

    // Debounced search filters state
    const [searchFilters, setSearchFilters] = useState({
        influencerId: "",
        recipientName: "",
        trackingNumber: "",
    });

    // Refresh key to trigger table refresh
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const [selectedIds, setSelectedIds] = useState<number[]>([]);
    const [allItemIds, setAllItemIds] = useState<number[]>([]);
    const [isAllSelected, setIsAllSelected] = useState(false);
    const [isSavingOne, setIsSavingOne] = useState(false);

    // Debounce inputFilters to update searchFilters and refreshKey
    useEffect(() => {
        const handler = setTimeout(() => {
            setSearchFilters(inputFilters);
            setRefreshKey(_.uniqueId());
        }, 400);
        return () => clearTimeout(handler);
    }, [inputFilters]);

    // Table columns definition as required by PagingTable
    const columns = [
        {
            field: "seller",
            label: "선택",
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
        { field: "influencerShipmentId", label: "ID", visible: true, creatable: false, editable: false },
        { field: "influencerId", label: "인플루언서ID", visible: true, creatable: false, editable: false },
        { field: "productId", label: "상품ID", visible: true, creatable: false, editable: false },
        { field: "recipientName", label: "수령인", visible: true, creatable: false, editable: false },
        { field: "phoneNumber", label: "연락처", visible: true, creatable: false, editable: false },
        { field: "shippingAddress", label: "주소", visible: true, creatable: false, editable: false },
        { field: "shippingAddressDetail", label: "상세주소", visible: true, creatable: false, editable: false },
        { field: "shippingAddressZipCode", label: "우편번호", visible: true, creatable: false, editable: false },
        { field: "quantity", label: "수량", visible: true, creatable: false, editable: false },
        { field: "shippingCompanyType", label: "택배사타입", visible: true, creatable: false, editable: false },
        { field: "shippingCompany", label: "택배사", visible: true, creatable: false, editable: false },
        { field: "trackingNumber", label: "운송장번호", visible: true, creatable: false, editable: false },
        { field: "deliveredAt", label: "배송완료일", visible: true, creatable: false, editable: false },
        { field: "createdAt", label: "생성일", visible: true, creatable: false, editable: false },
    ];

    const onCheckboxChanged = useCallback(
        (checked: boolean, id: number) => {
            setSelectedIds((prev) => {
                const newSelected = checked ? [...prev, id] : prev.filter((i) => i !== id);
                setIsAllSelected(newSelected.length === allItemIds.length);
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
                influencerId: filters?.influencerId || undefined,
                recipientName: filters?.recipientName || undefined,
                trackingNumber: filters?.trackingNumber || undefined,
            };
            // Remove undefined params
            Object.keys(params).forEach(
                (key) => params[key] === undefined && delete params[key]
            );
            const res = await authClient.get("/shipping/influencer-shipments", { params });
            // Assume the API returns { data: { items: [], total: number } }
            const ids = res.data.data.items.map((item) => item.influencerShipmentId);
            setAllItemIds((prev) => (JSON.stringify(prev) === JSON.stringify(ids) ? prev : ids));
            return {
                items: res.data?.data.items || [],
                page,
                total: res.data?.data.total || 0,
            };
        } catch (err) {
            toast.error("데이터를 불러오는 데 실패했습니다.");
            return { items: [], page, total: 0 };
        }
    };

    const createTracxlogisOrder = async () => {
        if (!selectedIds || selectedIds.length === 0) return alert("배송 처리할 주문 건을 선택해주세요.");
        if (isSavingOne) return;
        setIsSavingOne(true);

        try {
            const response = await authClient.post("/shipping/tracxlogis/create-order", selectedIds, { timeout: 60000 });
            const data = response.data.data;
            if (data.errors?.length > 0) {
                console.warn("일부 주문 실패:", data.errors);
                data.errors.map((error) => {
                    toast.warn(`${error.orderItemId}번 상품은 ${error.message}의 이유로 Tracxlogis 주문 및 송장 생성에 실패했습니다.`);
                })
            }

            if (data.errors?.length === selectedIds.length) {
                throw new Error(
                    data.errors.map((error) => `${error.orderItemId}-${error.message}`).join(', ')
                );
            }

            const byteCharacters = atob(data.pdf.replace(/\s/g, ''));
            const byteNumbers = new Array(byteCharacters.length);
            for (let i = 0; i < byteCharacters.length; i++) {
                byteNumbers[i] = byteCharacters.charCodeAt(i);
            }
            const byteArray = new Uint8Array(byteNumbers);

            const pdfBlob = new Blob([byteArray], { type: "application/pdf" });
            const downloadUrl = URL.createObjectURL(pdfBlob);
            const link = document.createElement("a");
            link.href = downloadUrl;
            link.download = `송장출력지_${Date.now()}.pdf`;
            document.body.appendChild(link);
            link.click();
            link.remove();
            URL.revokeObjectURL(downloadUrl);
            setRefreshKey(randomString());
        } catch (error) {
            if (error instanceof Error) {
                console.error("Tracxlogis 주문 및 송장 생성 실패:", error.stack);
                toast.error(`Tracxlogis 주문 및 송장 생성 실패: ${error.message}`);
            }
        } finally {
            setIsSavingOne(false);
        }
    };

    return (
        <Card>
            <div className="p-3">
                <PageTitle>인플루언서 협찬 상품 목록</PageTitle>
                <button className="bg-yellow-500 text-white px-4 py-2 rounded" onClick={createTracxlogisOrder} disabled={isSavingOne}>
                    {isSavingOne ? <SpinnerMedium /> : 'Tracxlogis 주문 생성'}
                </button>
                <div className="flex justify-end space-x-2">
                    <div>
                        <Button onButtonClicked={() => toggleAll(!isAllSelected)}>{isAllSelected ? "전체선택 해제" : "전체선택"}</Button>
                    </div>
                </div>
                <div className="mb-3 flex gap-2">
                    <input
                        value={inputFilters.influencerId}
                        onChange={(e) => setInputFilters((prev) => ({ ...prev, influencerId: e.target.value }))}
                        placeholder="인플루언서ID"
                        style={{ width: 150 }}
                    />
                    <input
                        value={inputFilters.recipientName}
                        onChange={(e) => setInputFilters((prev) => ({ ...prev, recipientName: e.target.value }))}
                        placeholder="수령인"
                        style={{ width: 150 }}
                    />
                    <input
                        value={inputFilters.trackingNumber}
                        onChange={(e) => setInputFilters((prev) => ({ ...prev, trackingNumber: e.target.value }))}
                        placeholder="운송장번호"
                        style={{ width: 150 }}
                    />
                </div>
                <PagingTable columns={columns} fetchData={fetchData} additionalParams={searchFilters} refreshKey={refreshKey} />
            </div>
        </Card>
    );
};

export default InfluencerSponsorshipProductList;