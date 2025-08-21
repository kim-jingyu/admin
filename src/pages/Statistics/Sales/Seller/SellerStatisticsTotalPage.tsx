import authClient from "apis/auth";
import { AxiosError } from "axios";
import MonthWithStep from "components/Form/Datepicker/MonthWithStep";
import SimpleTable from "components/Table/Simple";
import PageTitle from "components/Title/Page";
import moment from "moment";
import numeral from "numeral";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";

const SellerStatisticsTotalPage = () => {
    const [yesterdaySellerStats, setYesterdaySellerStats] = useState<any[]>([]);
    const [thisMonthSellerStats, setThisMonthSellerStats] = useState<any[]>([]);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf("month").format("YYYY-MM-DD"));

    useEffect(() => {
        getYesterdaySellerStatistics();
    }, []);

    useEffect(() => {
        getThisMonthSellersTotalStatistics();
    }, [selectedMonth]);

    const getYesterdaySellerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/sellers/yesterday');
            setYesterdaySellerStats(response.data.data ?? []);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    }

    const getThisMonthSellersTotalStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/sellers/target-month/total', {
                params: { targetMonth: selectedMonth }
            });
            setThisMonthSellerStats(response.data.data ?? []);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    }

    const sellerColumns = [
        { field: "sellerName", label: "셀러명", visible: true },
        { field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            <PageTitle>셀러별 매출 통계</PageTitle>

            <div className="mt-6">
                <div className="flex items-center gap-x-4 mb-2">
                    <h1 className="text-m font-semibold">월별 매출</h1>
                    <MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf("month").format("YYYY-MM-DD"))} />
                </div>
                <SimpleTable data={thisMonthSellerStats} columns={sellerColumns} />
            </div>

            <div className="mt-6">
                <h1 className="text-m font-semibold">전날 매출</h1>
                <SimpleTable data={yesterdaySellerStats} columns={sellerColumns} />
            </div>
        </div>
    );
};

export default SellerStatisticsTotalPage;