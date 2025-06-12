import React, { useEffect, useState } from "react";
import MonthWithStep from "components/Form/Datepicker/MonthWithStep";
import Select, { SelectItem } from "components/Form/Select";
import SimpleTable from "components/Table/Simple";
import PageTitle from "components/Title/Page";
import Calendar from 'react-calendar';
import moment from 'moment-timezone';
import numeral from 'numeral';
import _ from 'lodash';
import './calendar.scss';
import authClient from "apis/auth";
import { toast } from "react-toastify";

export const SalesPage = () => {
    const [sellerItems, setSellerItems] = useState<SelectItem[]>([]);
    const [selectedSellerItem, setSelectedSellerItem] = useState<SelectItem | null>(null);
    const [selectedMonth, setSelectedMonth] = useState(moment().startOf('month').format("YYYY-MM-DD"));
    const [tableData, setTableData] = useState<any[]>([]);
    const [summaryTableData, setSummaryTableData] = useState<any[]>([]);

    useEffect(() => {
        getOrderItemsBySeller();
    }, []);

    useEffect(() => {
        if (!selectedSellerItem) return;
        getTableData();
    }, [selectedSellerItem, selectedMonth, sellerItems]);

    const getOrderItemsBySeller = async () => {
        try {
            const response = await authClient.get('/order-items/statistics/sales');
            const temp: SelectItem[] = response.data.data.map((e: any) => ({
                name: e.sellerName,
                data: e,
            }));
            setSellerItems(temp)
            if (temp.length > 0) {
                setSelectedSellerItem(temp[0]);
            }
        } catch (error) {
            toast.error('통계 데이터 가져오기에 실패했습니다.')
        }
    }

    const getTableData = () => {
        if (!selectedSellerItem?.data) return;

        // 해당 월의 일수 구하기
        const daysInMonth = moment(selectedMonth).daysInMonth();
        // 해당 월의 orderItemResponses만 필터링
        const orderItems = selectedSellerItem.data.orderItemResponses || [];

        // 일별 집계
        const dailyMap: { [date: string]: any } = {};
        for (let i = 1; i <= daysInMonth; i++) {
            const date = moment(selectedMonth).date(i).format("YYYY-MM-DD");
            dailyMap[date] = {
                purchase_at: date,
                daily_total_purchase: 0,
                daily_total_refund: 0,
                daily_total_used_point: 0,
                daily_total_earned_point: 0,
            };
        }

        orderItems.forEach((item: any) => {
            const date = moment(item.paidDate).format("YYYY-MM-DD");
            if (dailyMap[date]) {
                dailyMap[date].daily_total_purchase += item.paidAmount || 0;
                dailyMap[date].daily_total_refund += item.refundAmount || 0;
                dailyMap[date].daily_total_used_point += item.usedPoint || 0;
                dailyMap[date].daily_total_earned_point += item.earnedPoint || 0;
            }
        });

        const dailyArr = Object.values(dailyMap);

        setTableData(dailyArr);
        console.log(dailyArr);

        setSummaryTableData([{
            daily_total_purchase: _.sumBy(dailyArr, "daily_total_purchase"),
            daily_total_refund: _.sumBy(dailyArr, "daily_total_refund"),
            daily_total_used_point: _.sumBy(dailyArr, "daily_total_used_point"),
            daily_total_earned_point: _.sumBy(dailyArr, "daily_total_earned_point"),
        }]);
    };

    const summaryColumns = [
        { field: "daily_total_purchase", label: "구매금액", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "daily_total_refund", label: "환불금액", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "daily_total_used_point", label: "사용포인트", visible: true, render: (value) => numeral(value).format("0,0") },
        { field: "daily_total_earned_point", label: "적립포인트", visible: true, render: (value) => numeral(value).format("0,0") },
    ];

    const dailyColumns = [
        { field: "purchase_at", label: "구매일", visible: true, render: (value) => moment(value).format("YYYY-MM-DD") },
        ...summaryColumns,
    ];

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            <PageTitle>매출 통계</PageTitle>
            <div className="flex space-x-2 pb-2 overflow-auto">
                <div>
                    <Select items={sellerItems} selectedItem={selectedSellerItem} onChange={setSelectedSellerItem} />
                </div>
                <div className="z-40">
                    <MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf('month').format("YYYY-MM-DD"))} />
                </div>
            </div>
            <h1 className="text-sm font-semibold">
                월 합계
            </h1>
            <SimpleTable data={summaryTableData} columns={summaryColumns} />
            <h1 className="text-sm font-semibold">
                구매금액 현황
            </h1>
            <Calendar
                activeStartDate={new Date(selectedMonth)}
                showNavigation={false}
                calendarType="gregory"
                tileContent={({ date, view }) => {
                    if(_.isNil(tableData)) {
                        return null;
                    }
                    const found = tableData.find((data) => {
                        return moment(data.purchase_at).isSame(date, 'day');
                    });
                    return (
                        <div>
                            <div className="text-[9px] sm:text-sm">
                                {numeral(found?.daily_total_purchase).format("0,0") ?? 0}
                            </div>
                        </div>
                    )
                }}
            />
            <h1 className="text-sm font-semibold mt-2">
                일별 상세 데이터
            </h1>
            <SimpleTable data={tableData} columns={dailyColumns} />
        </div>
    )
}

export default SalesPage;