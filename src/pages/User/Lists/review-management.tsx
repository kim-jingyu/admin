import React, {useCallback, useEffect, useMemo, useState} from "react";
import Card from "../../../components/Card";
import PageTitle from "../../../components/Title/Page";
import PagingTable from "../../../components/Table/Paging";
import _ from "lodash";
import {voidPagingTableData} from "../../../components/Table/Paging/helper";
import authClient from "../../../apis/auth";
import {reviewColumns} from "./config";
import {toast} from "react-toastify";
import {URI} from "../../../common/path";
import Modal from "../../../components/Modal";
import {Search} from "lucide-react";
import IconButton from "../../../components/Form/Button/Icon";

const ReviewManagement = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const [inputValue, setInputValue] = useState('');
    const [deleteReviewPrompt, setDeleteReviewPrompt] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [showDetailModal, setShowDetailModal] = useState(false);
    const [selectedDetailItem, setSelectedDetailItem] = useState<any | null>(null);
    const [rating, setRating] = useState<number>(5);

    const [inputFilters, setInputFilters] = useState({
        productId: '',
        productName: '',
        userId: '',
    });

    // Debounced search filters state
    const [searchFilters, setSearchFilters] = useState({
        productId: '',
        productName: '',
        userId: '',
    });

    useEffect(() => {
        const handler = setTimeout(() => {
            setSearchFilters(inputFilters);
            setRefreshKey(_.uniqueId());
        }, 400);
        return () => clearTimeout(handler);
    }, [inputFilters]);

    const fetchData = async (page: number, limit: number, filters?: any) => {
        try {
            const params = {
                page,
                limit,
                productId: filters?.productId || undefined,
                productName: filters?.productName || undefined,
                userId: filters?.userId || undefined,
            };

            const ret = await authClient.get(`/reviews`, { params });
            return {
                items: ret.data.data.items,
                page: ret.data.data.page,
                total: ret.data.data.total,
            };
        } catch (e) {
            console.error("[fetchData] error", e);
            return voidPagingTableData;
        }
    }

    const onCreate = useCallback(async (data) => {
        try {
            await authClient.post('/reviews', data);
            toast.success("리뷰가 성공적으로 생성되었습니다");
            setRefreshKey(_.uniqueId());
            return true;
        } catch (e) {
            console.error("[onCreate] error", e);
            toast.error('리뷰 생성에 실패했습니다. ' + (e.response?.data?.message || ''));
            return false;
        }
    }, []);

    const onEdit = useCallback(async (param) => {
        try {
            const data = {
                visibilityStatus: param.visibilityStatus,
                approvalStatus: param.approvalStatus,
                reviewerName: param.reviewerName,
            };
            await authClient.patch(`/reviews/${param.reviewId}`, data);
            setRefreshKey(_.uniqueId());
            return true;
        } catch (e) {
            console.error('[onEdit] error', e);
            toast.error('리뷰 수정에 실패했습니다. ' + (e.response?.data?.message || ''));
            return false;
        }
    }, []);

    const onDelete = async (data) => {
        setDeleteReviewPrompt(true);
        setDeleteTarget(data);
        return false;
    };

    const deleteReview = async () => {
        if (inputValue !== '삭제합니다') {
            alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
            return;
        }
        try {
            if (!deleteTarget) return;
            await authClient.delete(`/reviews/${deleteTarget.reviewId}`);
            toast.success("리뷰가 성공적으로 삭제되었습니다");
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error('[onDelete] error', e);
            toast.error('리뷰 삭제에 실패했습니다. ' + (e.response?.data?.message || ''));
        } finally {
            setDeleteReviewPrompt(false);
            setInputValue('');
            setDeleteTarget(null);
        }
    };

    const handleCancel = () => {
        setDeleteReviewPrompt(false);
        setInputValue('');
    };

    const openDetailModal = useCallback(async (row: any) => {
        setSelectedDetailItem(row);
        setRating(row.rating);
        setShowDetailModal(true);
    }, []);

    const columnInfosWithTask = useMemo(
        () => [
            {
                field: "task",
                label: "작업",
                visible: true,
                render: (_value: any, _field: string, row: any) => (
                    <div className="flex items-center space-x-1.5">
                        <IconButton paddingClassName="px-2 py-1" onButtonClicked={() => openDetailModal(row)}>
                            <div className="text-xs">상세보기</div>
                        </IconButton>
                    </div>
                ),
                align: "center" as const,
            },
            ...reviewColumns,
        ],
        [openDetailModal],
    );

    return (
        <Card>
            <div className="p-3">
                <PageTitle>리뷰 관리 페이지</PageTitle>
                <div className="mb-6">
                    <div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm gap-3">
                        <Search className="w-4 h-4 text-gray-400" />
                        <input
                            value={inputFilters.productId}
                            onChange={(e) => setInputFilters((prev) => ({ ...prev, productId: e.target.value }))}
                            placeholder="상품 ID"
                            className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
                        />
                        <input
                            value={inputFilters.productName}
                            onChange={(e) => setInputFilters((prev) => ({ ...prev, productName: e.target.value }))}
                            placeholder="상품 이름"
                            className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
                        />
                        <input
                            value={inputFilters.userId}
                            onChange={(e) => setInputFilters((prev) => ({ ...prev, userId: e.target.value }))}
                            placeholder="유저 ID"
                            className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
                        />
                    </div>
                </div>
                <PagingTable
                    refreshKey={refreshKey}
                    fetchData={fetchData}
                    additionalParams={searchFilters}
                    columns={columnInfosWithTask}
                    createUrl={URI.USER_REVIEW_WRITE}
                    isCrudable={true}
                    onCreate={onCreate}
                    onEdit={(row) => onEdit(row)}
                    onDelete={(row) => onDelete(row)}
                    windowSize={20}
                />
            </div>

            {deleteReviewPrompt && (
                <Modal title="삭제 확인" onClose={() => setDeleteReviewPrompt(false)}>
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
                                onClick={deleteReview}
                                className="px-4 py-2 bg-red-500 text-white rounded"
                            >
                                삭제
                            </button>
                        </div>
                    </div>
                </Modal>
            )}

            {showDetailModal && selectedDetailItem && (
                <Modal
                    title="주문 상세 내역"
                    onClose={() => {
                        setShowDetailModal(false);
                        setRating(5);
                    }}
                >
                    <div className="p-6 space-y-6 text-gray-800">
                        <div className="space-y-2">
                            <p>
                                <span className="font-semibold text-gray-700">리뷰 ID:</span>{" "}
                                {selectedDetailItem.reviewId}
                            </p>
                            <p>
                                <span className="font-semibold text-gray-700">리뷰어 이름:</span>{" "}
                                {selectedDetailItem.reviewerName}
                            </p>
                        </div>

                        <div>
                            <p className="font-semibold text-gray-700 mb-2">별점</p>
                            <div className="flex space-x-2 bg-gray-50 p-3 rounded-lg">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        disabled
                                        className={`flex h-10 w-10 items-center justify-center rounded-full transition-all focus:outline-none ${
                                            rating >= num
                                                ? "bg-yellow-400 text-white"
                                                : "bg-gray-200 text-gray-400"
                                        }`}
                                    >
                                        ⭐
                                    </button>
                                ))}
                            </div>
                        </div>

                        <div>
                            <p className="font-semibold text-gray-700 mb-1">리뷰 내용</p>
                            <hr className="border-gray-300 mb-3" />
                            <div className="whitespace-pre-wrap break-words leading-relaxed text-gray-700">
                                {selectedDetailItem.content}
                            </div>
                        </div>
                    </div>
                </Modal>
            )}
        </Card>
    )
}

export default ReviewManagement;