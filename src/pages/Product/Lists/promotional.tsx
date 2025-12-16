import authClient from "apis/auth";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _, { isEmpty } from "lodash";
import React, { useCallback, useMemo, useState } from "react";
import { toast } from "react-toastify";
import { columns, promotionColumns, recommendColumns } from "./config";
import Button from "components/Form/Button";
import Modal from "components/Modal";
import ToggleSearchInput from "components/Form/Input/ToggleSearch";

interface FilterParams {
    page: number;
    limit: number;
}

const PromotionalProductLists = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const [selectedPromotinals, setSelectedPromotinals] = useState<number[]>([]);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [modalProducts, setModalProducts] = useState([]);
    const [modalPage, setModalPage] = useState(1);
    const [modalTotal, setModalTotal] = useState(0);
    const [selectedProductIds, setSelectedProductIds] = useState([]);
    const [modalPageSize] = useState(10);
    const [searchText, setSearchText] = useState("");
    const [deleteProductPrompt, setDeleteProductPrompt] = useState(false);
    const [inputValue, setInputValue] = useState('');
    const columnsWithCheckbox = useMemo(
        () => [
            {
                field: "__checkbox__",
                label: "",
                visible: true,
                width: " 40",
                render: (value: any, field: string, row: any) => (
                    <input
                        type="checkbox"
                        checked={selectedPromotinals.includes(row.promotionalProductId)}
                        onChange={(e) => {
                            const isChecked = e.target.checked;
                            setSelectedPromotinals((prev) =>
                                isChecked ? [...prev, row.promotionalProductId] : prev.filter((id) => id !== row.promotionalProductId),
                            );
                        }}
                    />
                ),
            },
            ...promotionColumns,
        ],
        [selectedPromotinals],
    );

    const handleOpenModal = () => {
        fetchModalProducts(1);
        setIsModalOpen(true);
        setSelectedProductIds([]);
    };
    const fetchModalProducts = async (page = 1, search = searchText) => {
        try {
            const res = await authClient.get("/products", {
                params: { page, limit: modalPageSize, statusList: "ON_SALE,PENDING", isDisplayed: true, excludeRecommended: false, searchText: search, excludePromotion:true },
            });
            setModalProducts(res.data.data.items);
            setModalTotal(res.data.data.total);
            setModalPage(page);
        } catch (e) {
            toast.error("상품 목록을 불러오지 못했습니다");
        }
    };

    const fetchData = useCallback(async (page: number, limit: number) => {
        try {
            const params: FilterParams = {
                page,
                limit,
            };
            const ret = await authClient.get(`/promotional-products`, { params });
            return {
                items: ret.data.data.items,
                page: ret.data.data.page,
                total: ret.data.data.total,
            };
        } catch (e) {
            return voidPagingTableData;
        }
    }, []);

    const onDelete = async () => {
        setDeleteProductPrompt(true);
    };

    const deleteInfluencer = async () => {
        if (selectedPromotinals.length === 0) {
            toast.warn("삭제할 항목을 선택해주세요");
            return;
        }
        if (inputValue !== '삭제합니다') {
            alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
            return;
        }
        try {
            await authClient.delete(`/promotional-products`, {
                data: { ids: selectedPromotinals },
            });
            toast.success("선택한 추천상품이 삭제되었습니다");
            setSelectedPromotinals([]);
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[handleBulkDelete] error", e);
            toast.error("삭제에 실패했습니다");
        } finally {
            setDeleteProductPrompt(false);
            setInputValue('');
        }
    }

    const handleCancel = () => {
        setDeleteProductPrompt(false);
        setInputValue('');
    };

    const handleCreate = async () => {
        if (selectedProductIds.length === 0) {
            toast.warn("추가할 항목을 선택해주세요");
            return;
        }
        const ok = window.confirm("선택한 추천상품을 추가하시겠습니까?");
        if (!ok) return;
        try {
            await authClient.post(`/promotional-products`, {
                data: { productIds: selectedProductIds },
            });
            toast.success("선택한 추천상품이 추가되었습니다");
            setSelectedProductIds([]);
            fetchModalProducts(modalPage);
        } catch (e) {
            if (e.status === 400) {
                return toast.error(e.response.data.message);
            }
            toast.error("상품추가 실패했습니다");
        }
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setRefreshKey(_.uniqueId());
    };

    return (
        <Card>
            <div className="p-3">
                <PageTitle>프로모션상품목록</PageTitle>
                <div className="flex gap-1 mb-1 justify-end">
                    <Button
                        size="sm"
                        classNames="w-8 h-8 p-1 flex items-center justify-center rounded"
                        aria-label="선택삭제"
                        type="button"
                        onButtonClicked={handleOpenModal}
                    >
                        <span className="text-2xl leading-none">+</span>
                    </Button>
                    <Button
                        onButtonClicked={onDelete}
                        size="sm"
                        disabled={selectedPromotinals.length === 0}
                        classNames="w-8 h-8 p-1 flex items-center justify-center rounded"
                        aria-label="선택삭제"
                        type="button"
                    >
                        <span className="text-2xl leading-none">-</span>
                    </Button>
                </div>
                <PagingTable
                    refreshKey={refreshKey}
                    fetchData={fetchData}
                    columns={columnsWithCheckbox}
                    isCrudable={false}
                    isEditable={false}
                    windowSize={20}
                />
                <Modal title="상품 선택" isOpen={isModalOpen} onClose={handleCloseModal} showFooter={false}>
                    <div className="overflow-x-auto">
                        <div className="min-w-36 mb-2">
                            <ToggleSearchInput
                                upperLabel="검색"
                                upButtonLabel="적용"
                                downButtonLabel="해제"
                                initialValue={searchText}
                                initialIsUp={isEmpty(searchText)}
                                onToggle={(isUp, value) => {
                                    setSearchText(isUp ? "" : value);
                                    fetchModalProducts(1, isUp ? "" : value); // 검색어 변경 시 1페이지로 검색
                                }}
                                placeholder="검색어 입력"
                            />
                        </div>
                        <table className="w-full border-collapse">
                            <thead>
                                <tr className="bg-gray-50">
                                    <th className="w-12 px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200"></th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">브랜드</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">상품ID</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">상품명</th>
                                    <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900 border-b border-gray-200">카테고리</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-200">
                                {modalProducts.map((product) => (
                                    <tr key={product.productId} className="hover:bg-gray-50">
                                        <td className="px-4 py-2 text-center">
                                            <input
                                                type="checkbox"
                                                className="h-4 w-4 rounded border-gray-300 text-rose-400 focus:ring-rose-400"
                                                checked={selectedProductIds.includes(product.productId)}
                                                onChange={(e) => {
                                                    setSelectedProductIds((prev) =>
                                                        e.target.checked
                                                            ? [...prev, product.productId]
                                                            : prev.filter((id) => id !== product.productId),
                                                    );
                                                }}
                                            />
                                        </td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{product.seller?.name ?? "정보 없음"}</td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{product.productId}</td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{product.name}</td>
                                        <td className="px-4 py-2 text-sm text-gray-900">{product.category?.name ?? "정보 없음"}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                        <div className="flex justify-between items-center mt-2">
                            <span className="text-sm text-gray-500">
                                {modalTotal > 0 && (
                                    <>
                                        총 {modalTotal}개 중 {modalPage} / {Math.ceil(modalTotal / modalPageSize)} 페이지
                                    </>
                                )}
                            </span>
                            <div className="flex gap-1">
                                <Button
                                    size="sm"
                                    classNames="bg-gray-200 text-gray-700"
                                    disabled={modalPage === 1}
                                    onButtonClicked={() => fetchModalProducts(modalPage - 1, searchText)}
                                >
                                    이전
                                </Button>
                                <Button
                                    size="sm"
                                    classNames="bg-gray-200 text-gray-700"
                                    disabled={modalPage * modalPageSize >= modalTotal}
                                    onButtonClicked={() => fetchModalProducts(modalPage + 1, searchText)}
                                >
                                    다음
                                </Button>
                            </div>
                        </div>
                    </div>
                    <div className="mt-6">
                        <div className="flex justify-end gap-3 p-4 rounded-b-lg bg-rose-50">
                            <Button
                                size="md"
                                classNames="bg-rose-400 hover:bg-rose-500 text-white px-4 py-2 rounded-lg transition-all"
                                disabled={selectedProductIds.length === 0}
                                onButtonClicked={handleCreate}
                            >
                                추가
                            </Button>
                            <Button
                                size="md"
                                classNames="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition-all"
                                onButtonClicked={handleCloseModal}
                            >
                                닫기
                            </Button>
                        </div>
                    </div>
                </Modal>
                {deleteProductPrompt && (
                    <Modal title="삭제 확인" onClose={() => setDeleteProductPrompt(false)}>
                        <div className="p-4 space-y-4">
                            <p className="mb-4">
                                삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.
                            </p>
                            <input
                                type="text"
                                value={inputValue}
                                placeholder="삭제합니다"
                                onChange={(e) => setInputValue(e.target.value)}
                                className="w-full border p-2 mb-4 rounded"
                            />
                            <div className="flex justify-end gap-2">
                            <button onClick={handleCancel} className="px-4 py-2 border rounded">
                                취소
                            </button>
                            <button
                                onClick={deleteInfluencer}
                                className="px-4 py-2 bg-red-500 text-white rounded"
                            >
                                삭제
                            </button>
                            </div>
                        </div>
                    </Modal>
                )}
            </div>
        </Card>
    );
};

export default PromotionalProductLists
