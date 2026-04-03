import React, { useEffect, useState } from 'react';
import PageTitle from '../../../../components/Title/Page';
import MonthWithStep from '../../../../components/Form/Datepicker/MonthWithStep';
import moment from 'moment';
import authClient from '../../../../apis/axios/auth';
import SimpleTable from '../../../../components/Table/Simple';
import Calendar from 'react-calendar';
import numeral from 'numeral';

interface Statistics {
	confirmedAt: Date;
	count: number;
	price: number;
}

const WholeStatisticsPage = () => {
	const [selectedMonth, setSelectedMonth] = useState(moment().startOf('month').format('YYYY-MM-DD'));
	const [statistics, setStatistics] = useState<Statistics[]>();
	const [dailyMap, setDailyMap] = useState<Map<String, Statistics[]>>();
	const [totalCount, setTotalCount] = useState<number>(0);
	const [totalPrice, setTotalPrice] = useState<number>(0);

	useEffect(() => {
		getThisMonthWholeStatistics().catch((e) => console.error(e instanceof Error ? e.stack : String(e)));
	}, [selectedMonth]);

	const getThisMonthWholeStatistics = async () => {
		const response = await authClient.get('/statistics/whole', { params: { targetMonth: selectedMonth } });
		const items = response.data.data;

		const newDailyMap = new Map<String, Statistics[]>();
		let tc = 0;
		let tp = 0;

		items.forEach((item: Statistics) => {
			const dateKey = String(item.confirmedAt).split('T')[0];

			if (newDailyMap.has(dateKey)) {
				newDailyMap.get(dateKey)!.push(item);
				return;
			}
			newDailyMap.set(dateKey, [item]);

			tc += Number(item.count);
			tp += Number(item.price);
		});

		const newStatistics = [];

		for (const [key, values] of newDailyMap.entries()) {
			const dailyTotal = values.reduce(
				(prev, cur) => ({ confirmedAt: key, count: Number(prev.count) + Number(cur.count), price: Number(prev.price) + Number(cur.price) }),
				{
					confirmedAt: key,
					count: 0,
					price: 0,
				},
			);

			newStatistics.push(dailyTotal);
		}

		setTotalCount(tc);
		setTotalPrice(tp);
		setStatistics(newStatistics);
		setDailyMap(newDailyMap);
	};

	const columns = [
		{ field: 'confirmedAt', label: '구매일', visible: true },
		{ field: 'count', label: '판매수', visible: true },
		{ field: 'price', label: '판매금액', visible: true },
	];

	return (
		<div className="mx-auto max-w-screen-lg px-4 py-8">
			<PageTitle>전체 매출 통계</PageTitle>

			<div className="mt-6 mb-6">
				<MonthWithStep onDtChanged={(date: Date) => setSelectedMonth(moment(date).startOf('month').format('YYYY-MM-DD'))} />
			</div>

			<div>
				<h1 className="text-m font-semibold">월별 매출</h1>
				<ul className="mt-3 space-y-2 list-disc list-inside text-gray-600">
					<li>
						<span className="font-medium text-gray-700">총 판매수: </span>
						{totalCount.toLocaleString()}건
					</li>
					<li>
						<span className="font-medium text-gray-700">총 매출: </span>
						{totalPrice.toLocaleString()}원
					</li>
				</ul>

				<h1 className="mt-6 mb-2 text-m font-semibold">일별 매출 캘린더</h1>
				<Calendar
					activeStartDate={new Date(selectedMonth)}
					showNavigation={false}
					tileContent={({ date }) => {
						const stat = dailyMap?.get(moment(date).format('YYYY-MM-DD'));

						return (
							<div className="text-xs text-center">
								<div>판매수: {numeral(stat?.reduce((acc, cur) => acc + Number(cur.count), 0)).format('0,0') ?? 0}</div>
								<div>매출: {numeral(stat?.reduce((acc, cur) => acc + Number(cur.price), 0)).format('0,0') ?? 0}</div>
							</div>
						);
					}}
				/>
				<h1 className="mt-6 mb-2 text-m font-semibold">일별 상세 데이터</h1>
				<SimpleTable
					data={statistics}
					columns={columns}
				/>
			</div>
		</div>
	);
};

export default WholeStatisticsPage;
