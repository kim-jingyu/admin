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

const ReviewManagement = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());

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
                    windowSize={20}
                />
            </div>
        </Card>
    )
}

export default ReviewManagement;