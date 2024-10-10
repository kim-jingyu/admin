import React, { useState } from "react";
import PagingTable from "components/Table/Paging";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { voidPagingTableData } from "components/Table/Paging/helper";
import { columns } from "./config";
import axios from "axios";
import { toast } from "react-toastify";
import _ from "lodash";

const StaffLists = () => {
    const [refreshKey, setRefreshKey] = useState(_.uniqueId());
    const fetchData = async () => {
        try {
            const ret = await axios.get(`https://rest.39f.io/staff`);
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
            const ret = await axios.post(`https://rest.39f.io/staff`, data);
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
            const ret = await axios.put(`https://rest.39f.io/staff/${data.staffId}`, _.omit(data, ['staffId']));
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
            const ret = await axios.delete(`https://rest.39f.io/staff/${data.staffId}`);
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