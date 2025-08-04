import authClient from "apis/auth";
import { AxiosError } from "axios";
import SimpleTable from "components/Table/Simple";
import PageTitle from "components/Title/Page";
import numeral from "numeral";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import Calendar from "react-calendar";
import moment from "moment";
import "../calendar.scss";
import MonthWithStep from "components/Form/Datepicker/MonthWithStep";

const SellerSalesPage = () => {
    const [sellerStats, setSellerStats] = useState<any[]>([]);
    const [yesterdaySellerStats, setYesterdaySellerStats] = useState<any[]>([]);
    const [selectedSeller, setSelectedSeller] = useState<string | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf("month").format("YYYY-MM-DD"));

    useEffect(() => {
        getSellerStatistics();
        getYesterdaySellerStatistics();
    }, []);

    const getSellerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/sellers');
            setSellerStats(response.data.data ?? []);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    };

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

    // 셀러 선택 드롭다운용
    const sellerNames = sellerStats.map((s) => s.sellerName);

    // 선택된 셀러의 일별 데이터
    const dailyMap: { [date: string]: any } = {};
    if (selectedSeller) {
        sellerStats
            .filter((s) => s.sellerName === selectedSeller)
            .forEach((stat) => {
                const date = moment(stat.date).format("YYYY-MM-DD");
                dailyMap[date] = stat;
            });
    }

    const sellerColumns = [
        { field: "sellerName", label: "셀러명", visible: true },
        { field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            <PageTitle>셀러별 매출 통계</PageTitle>

            <div className="flex items-center space-x-2 pb-2 mt-4 overflow-visible">
                <div className="">
                    <select
                        className="border p-2 rounded"
                        value={selectedSeller ?? ""}
                        onChange={(e) => setSelectedSeller(e.target.value)}
                    >
                        <option value="" disabled={true}>셀러 선택</option>
                        {sellerNames.map((name) => (
                            <option key={name} value={name}>{name}</option>
                        ))}
                    </select>
                </div>
                <div className="z-40 m-6">
                    <MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf("month").format("YYYY-MM-DD"))} />
                </div>
            </div>

            <div>
                <h1 className="text-m font-semibold">전날 매출</h1>
                <SimpleTable data={yesterdaySellerStats} columns={sellerColumns} />
            </div>

            {selectedSeller && (
                <>
                    <h2 className="mt-6 mb-2 font-semibold">일별 매출 캘린더</h2>
                    <Calendar
                        activeStartDate={new Date(selectedMonth)}
                        showNavigation={false}
                        tileContent={({ date }) => {
                            const key = moment(date).format("YYYY-MM-DD");
                            const stat = dailyMap[key];
                            return (
                                <div className="text-xs text-center">
                                    <div>판매수: {numeral(stat?.salesCount).format("0,0") ?? 0}</div>
                                    <div>매출: {numeral(stat?.salesAmount).format("0,0") ?? 0}</div>
                                </div>
                            );
                        }}
                    />
                </>
            )}
        </div>
    );
};

export default SellerSalesPage;