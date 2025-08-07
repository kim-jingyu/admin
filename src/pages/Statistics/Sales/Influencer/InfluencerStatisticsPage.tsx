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
import { SelectItem } from "components/Form/Select";

interface Influencer {
    influencerId: string;
    influencerName: string;
}

const InfluencerSalesPage = () => {
    const [influencerStats, setInfluencerStats] = useState<any[]>([]);
    const [selectedInfluencerItem, setSelectedInfluencerItem] = useState<any>(null);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf("month").format("YYYY-MM-DD"));
    const [tableData, setTableData] = useState<any[]>([]);
    const [influencerItems, setInfluencerItems] = useState<SelectItem[]>([]);
    const [dailyMap, setDailyMap] = useState<{ [date: string]: any }>({});
    const [influencers, setInfluencers] = useState<Influencer[]>([]);
    const [thisMonthInfluencerStats, setThisMonthInfluencerStats] = useState<any[]>([]);

    useEffect(() => {
        if (selectedInfluencerItem) {
            getTableData();
        }
    }, [selectedInfluencerItem, influencerStats]);

    useEffect(() => {
        getInfluencers();
    }, []);

    useEffect(() => {
        getInfluencerStatistics();
    }, [selectedMonth])

    useEffect(() => {
        getThisMonthInfluencersTotalStatistics();
    }, [selectedInfluencerItem, selectedMonth]);

    const getThisMonthInfluencersTotalStatistics = async () => {
        try {
            const response = await authClient.get(`/statistics/influencers/${selectedInfluencerItem.influencerId}/this-month/total`, {
                params: { thisMonth: selectedMonth }
            })
            console.log(response.data.data);
            setThisMonthInfluencerStats([response.data.data]);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.error(error.message);
            }
        }
    }

    const getInfluencers = async () => {
        try {
            const response = await authClient.get('/influencers');
            const data = response.data.data;
            const temp: Influencer[] = data.items.map((d) => ({
                influencerId: d.influencerId,
                influencerName: d.name,
            }));
            console.log(temp);

            setInfluencers(temp);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.warn(`인플루언서 목록 가져오기 실패. ${error.message}`);
            }
        }
    }

    const getInfluencerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/influencers', {
                params: { thisMonth: selectedMonth }
            });
            setInfluencerStats(response.data.data ?? []);
            const temp: SelectItem[] = response.data.data.map((e) => ({
                influencerId: e.influencerId,
                name: e.influencerName,
                data: e,
            }));

            if (temp.length === 0) {
                setSelectedInfluencerItem(null);
                setInfluencerItems([]);
                throw new AxiosError('해당 월에 대한 인플루언서 매출 통계 데이터가 없습니다.');
            }
            setInfluencerItems(temp);
            if (temp.length > 0) {
                setSelectedInfluencerItem(temp[0]);
            }
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.warn(error.message);
            }
        }
    };

    const getTableData = () => {
        const dailyMap: { [date: string]: any } = {};
        if (selectedInfluencerItem) {
            const startOfMonth = moment(selectedMonth).startOf("month");
            const daysInMonth = moment(selectedMonth).daysInMonth();

            for (let i = 1; i <= daysInMonth; i++) {
                const date = moment(selectedMonth).date(i).format("YYYY-MM-DD");
                dailyMap[date] = {
                    date,
                    salesCount: 0,
                    salesAmount: 0,
                };
            }

            influencerStats
                .filter((s) =>
                    s.influencerName === selectedInfluencerItem.name &&
                    moment(s.date).isBetween(startOfMonth, moment(selectedMonth).endOf("month"), undefined, '[]')
                )
                .forEach((stat) => {
                    const date = moment(stat.date).format("YYYY-MM-DD");
                    if (dailyMap[date]) {
                        dailyMap[date].salesCount += stat.salesCount || 0;
                        dailyMap[date].salesAmount += stat.salesAmount || 0;
                    }
                });
        }
        setDailyMap(dailyMap);
        const dailyArr = Object.values(dailyMap);
        setTableData(dailyArr);
    }

    const dailyColumns = [
        { field: "date", label: "날짜", visible: true, render: (value) => moment(value).format("YYYY-MM-DD") },
        { field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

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
                        value={selectedInfluencerItem?.name ?? ""}
                        onChange={(e) => {
                            const selected = influencerItems.find((item) => item.name === e.target.value);
                            if (!selected) {
                                toast.warn('해당 인플루언서에 대한 매출 통계 데이터가 없습니다.');
                                setSelectedInfluencerItem(null);
                                setThisMonthInfluencerStats([]);
                                return;
                            }
                            setSelectedInfluencerItem(selected);
                        }}
                    >
                        <option value="" disabled={true}>인플루언서 선택</option>
                        {influencers.map((item) => (
                            <option key={item.influencerName} value={item.influencerName}>{item.influencerName}</option>
                        ))}
                    </select>
                </div>
                <div className="">
                    <MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf("month").format("YYYY-MM-DD"))} />
                </div>
            </div>

            <div>
                <h1 className="text-m font-semibold">월별 매출</h1>
                <SimpleTable data={thisMonthInfluencerStats} columns={influencerColumns} />
            </div>

            {selectedInfluencerItem && (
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

                    <h1 className="text-sm font-semibold mt-2">일별 상세 데이터</h1>
                    <SimpleTable data={tableData} columns={dailyColumns} />
                </>
            )}
        </div>
    );
};

export default InfluencerSalesPage;