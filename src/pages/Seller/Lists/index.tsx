import React, { useState } from "react";
import PagingTable from "components/Table/Paging";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { voidPagingTableData } from "components/Table/Paging/helper";
import { columns } from "./config";
import axios from "axios";
import { toast } from "react-toastify";
import _ from "lodash";

const SellerLists = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const fetchData = async () => {
        try {
            const ret = await axios.get(`https://rest.39f.io/sellers`);
            console.log("[fetchData] ret", ret);
            return {
                data: ret.data.data,
                page: 1,
                limit: 1
            }
        } catch (e) {
            console.error("[fetchData] error", e);
            return voidPagingTableData;
        }
    }

    const onCreate = async (data) => {
        console.log("[onCreate] callback", data);
        try {
            const ret = await axios.post(`https://rest.39f.io/sellers`, data);
            console.log("[onCreate] ret", ret);
            toast.success('seller saved successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onCreate] error", e);
            toast.error('Failed to save seller');
        }
        return true;
    }

    const onEdit = async (data) => {
        console.log("[onEdit] callback", data);
        try {
            if (_.isNil(data.sellerId)) {
                throw new Error('sellerId is required');
            }
            const ret = await axios.put(`https://rest.39f.io/sellers/${data.sellerId}`, _.omit(data, ['sellerId']));
            console.log("[onEdit] ret", ret);
            toast.success('seller updated successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onEdit] error", e);
            toast.error('Failed to update seller');
        }
        return true;
    }

    const onDelete = async (data) => {
        console.log("[onDelete] callback", data);
        const ok = window.confirm('Are you sure to delete this seller?');
        if (!ok) {
            return;
        }
        try {
            const ret = await axios.delete(`https://rest.39f.io/sellers/${data.sellerId}`);
            console.log("[onDelete] ret", ret);
            toast.success('seller deleted successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onDelete] error", e);
            toast.error('Failed to delete seller');
        }
        return true;
    }

    return (
        <Card>
            <div className="p-3">
                <PageTitle>판매자목록</PageTitle>
                <PagingTable
                    refreshKey={refreshKey}
                    fetchData={fetchData}
                    columns={columns}
                    isCrudable={true}
                    onCreate={onCreate}
                    onEdit={onEdit}
                    onDelete={onDelete}
                />
            </div>
        </Card>
    )
}

export default SellerLists;