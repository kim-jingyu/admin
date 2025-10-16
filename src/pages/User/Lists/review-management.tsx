import React, {useCallback, useState} from "react";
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

const ReviewManagement = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const [inputValue, setInputValue] = useState('');
    const [deleteReviewPrompt, setDeleteReviewPrompt] = useState(false);
    const [deleteTarget, setDeleteTarget] = useState<any>(null);

    const fetchData = async (page: number, limit: number) => {
        try {
            const params = {
                page,
                limit,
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
                isHidden: param.isHidden,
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

    return (
        <Card>
            <div className="p-3">
                <PageTitle>리뷰 관리 페이지</PageTitle>
                <PagingTable
                    refreshKey={refreshKey}
                    fetchData={fetchData}
                    columns={reviewColumns}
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
        </Card>
    )
}

export default ReviewManagement;