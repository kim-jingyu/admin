import React, { useState } from "react";
import PagingTable from "components/Table/Paging";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { voidPagingTableData } from "components/Table/Paging/helper";
import { columns } from "./config";
import axios from "axios";
import { toast } from "react-toastify";
import _ from "lodash";
import { ADMIN_SERVER_DOMAIN } from "config";
import { adminClient } from "apis/admin";

const StaffLists = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const fetchData = async () => {
        try {
            const ret = await adminClient.get(`/staffs`);
            console.log("[fetchData] ret", ret);
            return {
                items: ret.data.data.items,
                page: 1,
                limit: ret.data.data.total
            }
        } catch (e) {
            console.error("[fetchData] error", e);
            return voidPagingTableData;
        }
    }

    const onCreate = async (data) => {
        console.log("[onCreate] callback", data);
        try {
            const ret = await adminClient.post(`${ADMIN_SERVER_DOMAIN}/staffs`, data);
            console.log("[onCreate] ret", ret);
            toast.success('staff saved successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onCreate] error", e);
            toast.error('Failed to save staff');
        }
        return true;
    }

    const onEdit = async (data) => {
        console.log("[onEdit] callback", data);
        try {
            if (_.isNil(data.staffId)) {
                throw new Error('staffId is required');
            }
            const ret = await adminClient.put(`${ADMIN_SERVER_DOMAIN}/staffs/${data.staffId}`, _.omit(data, ['staffId']));
            console.log("[onEdit] ret", ret);
            toast.success('staff updated successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onEdit] error", e);
            toast.error('Failed to update staff');
        }
        return true;
    }

    const onDelete = async (data) => {
        console.log("[onDelete] callback", data);
        const ok = window.confirm('Are you sure to delete this staff?');
        if (!ok) {
            return;
        }
        try {
            const ret = await adminClient.delete(`${ADMIN_SERVER_DOMAIN}/staffs/${data.staffId}`);
            console.log("[onDelete] ret", ret);
            toast.success('staff deleted successfully');
            setRefreshKey(_.uniqueId());
        } catch (e) {
            console.error("[onDelete] error", e);
            toast.error('Failed to delete staff');
        }
        return true;
    }

    return (
        <Card>
            <div className="p-3">
                <PageTitle>직원목록</PageTitle>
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

export default StaffLists;