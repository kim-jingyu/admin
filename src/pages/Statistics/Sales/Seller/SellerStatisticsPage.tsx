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
import { SellerSearchSelect } from "pages/Product/Lists/seller-search";
import { SelectItem } from "components/Form/Select";

const SellerSalesPage = () => {
    const [sellerStats, setSellerStats] = useState<any[]>([]);
    const [selectedSellerItem, setSelectedSellerItem] = useState<any>(null);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf("month").format("YYYY-MM-DD"));
    const [tableData, setTableData] = useState<any[]>([]);
    const [dailyMap, setDailyMap] = useState<{ [date: string]: any }>({});
    const [sellerItems, setSellerItems] = useState<SelectItem[]>([]);
    const [thisMonthSellerStats, setThisMonthSellerStats] = useState<any[]>([]);

    useEffect(() => {
        if (selectedSellerItem) {
            getTableData();
        }
    }, [selectedSellerItem, sellerStats]);

    useEffect(() => {
        getSellerStatistics();
    }, [selectedMonth]);

    useEffect(() => {
        getThisMonthSellersTotalStatistics();
    }, [selectedMonth, selectedSellerItem]);

    const getThisMonthSellersTotalStatistics = async () => {
        try {
            const response = await authClient.get(`/statistics/sellers/${selectedSellerItem.sellerId}/this-month/total`, {
                params: { thisMonth: selectedMonth }
            });
            console.log(response.data.data);
            setThisMonthSellerStats([response.data.data]);
        } catch (error) {
            if (error instanceof AxiosError) {
                console.error(error.stack);
                toast.warn(error.message);
            }
        }
    }

    const getSellerStatistics = async () => {
        try {
            const response = await authClient.get('/statistics/sellers', {
                params: { thisMonth: selectedMonth }
            });
            setSellerStats(response.data.data ?? []);
            const temp: SelectItem[] = response.data.data.map((e) => ({
                sellerId: e.sellerId,
                name: e.sellerName,
                data: e,
            }))

            if (temp.length === 0) {
                setSelectedSellerItem(null);
                setSellerItems([]);
                throw new AxiosError('해당 월에 대한 셀러 매출 통계 데이터가 없습니다.');
            }
            setSellerItems(temp);
            if (temp.length > 0) {
				setSelectedSellerItem(temp[0]);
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
        if (selectedSellerItem) {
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

            sellerStats
                .filter((s) =>
                    s.sellerName === selectedSellerItem.name &&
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

    const sellerColumns = [
        { field: "sellerName", label: "셀러명", visible: true },
        { field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            <PageTitle>셀러별 매출 통계</PageTitle>

            <div className="flex space-x-2 pb-2  h- overflow-visible">
                <div className="">
                    <SellerSearchSelect
                        selectedSeller={selectedSellerItem ?? null}
                        onSellerChange={(seller) => {
                            if (!seller) {
                                setSelectedSellerItem(null);
                                return;
                            }
                            
                            const matched = sellerItems.find((item) => item.name === seller.name);
                            
                            if (!matched) {
                                toast.warn('해당 셀러에 대한 매출 통계 데이터가 없습니다.');
                                setSelectedSellerItem(null);
                                setThisMonthSellerStats([]);
                                return;
                            }

                            setSelectedSellerItem(matched);
                        }}
                    />
                </div>
                <div className="z-40 m-6">
                    <MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf("month").format("YYYY-MM-DD"))} />
                </div>
            </div>

            <div>
                <h1 className="text-m font-semibold">월별 매출</h1>
                <SimpleTable data={thisMonthSellerStats} columns={sellerColumns} />
            </div>

            {selectedSellerItem && (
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

export default SellerSalesPage;