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

const InfluencerSalesPage = () => {
    const [influencerStats, setInfluencerStats] = useState<any[]>([]);
    const [yesterdayInfluencerStats, setYesterdayInfluencerStats] = useState<any[]>([]);
    const [selectedInfluencer, setSelectedInfluencer] = useState<string | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf("month").format("YYYY-MM-DD"));

    useEffect(() => {
        getInfluencerStatistics();
        getYesterdayInfluencerStatistics();
    }, []);

    const getInfluencerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/influencers');
            setInfluencerStats(response.data.data ?? []);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    };

    const getYesterdayInfluencerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/influencers/yesterday');
            setYesterdayInfluencerStats(response.data.data ?? []);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    }

    // 인플루언서 선택 드롭다운용
    const influencerNames = influencerStats.map((s) => s.influencerName);

    // 선택된 인플루언서의 일별 데이터
    const dailyMap: { [date: string]: any } = {};
    if (selectedInfluencer) {
        influencerStats
            .filter((s) => s.influencerName === selectedInfluencer)
            .forEach((stat) => {
                const date = moment(stat.date).format("YYYY-MM-DD");
                dailyMap[date] = stat;
            });
    }

    const influencerColumns = [
        { field: "influencerName", label: "인플루언서명", visible: true },
        { field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            <PageTitle>인플루언서별 매출 통계</PageTitle>

            <div className="flex items-center space-x-2 pb-2 mt-4 overflow-visible">
                <div className="">
                    <select
                        className="border rounded"
                        value={selectedInfluencer ?? ""}
                        onChange={(e) => setSelectedInfluencer(e.target.value)}
                    >
                        <option value="" disabled={true}>인플루언서 선택</option>
                        {influencerNames.map((name) => (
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
                <SimpleTable data={yesterdayInfluencerStats} columns={influencerColumns} />
            </div>

            {selectedInfluencer && (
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

export default InfluencerSalesPage;