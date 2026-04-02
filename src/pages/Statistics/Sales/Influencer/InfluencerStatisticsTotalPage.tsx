import authClient from 'apis/axios/auth';
import { AxiosError } from 'axios';
import SimpleTable from 'components/Table/Simple';
import PageTitle from 'components/Title/Page';
import numeral from 'numeral';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import moment from 'moment';
import MonthWithStep from 'components/Form/Datepicker/MonthWithStep';

const InfluencerStatisticsTotalPage = () => {
	const [yesterdayInfluencerStats, setYesterdayInfluencerStats] = useState<any[]>([]);
	const [thisMonthInfluencerStats, setThisMonthInfluencerStats] = useState<any[]>([]);
	const [selectedMonth, setSelectedMonth] = useState(moment().startOf('month').format('YYYY-MM-DD'));

	useEffect(() => {
		getYesterdayInfluencerStatistics();
	}, []);

	useEffect(() => {
		getThisMonthInfluencersTotalStatistics();
	}, [selectedMonth]);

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
	};

	const getThisMonthInfluencersTotalStatistics = async () => {
		try {
			const response = await authClient.get('/statistics/influencers/target-month/total', {
				params: { targetMonth: selectedMonth },
			});
			setThisMonthInfluencerStats(response.data.data ?? []);
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(error.message);
			}
		}
	};

	const influencerColumns = [
		{ field: 'influencerName', label: '인플루언서명', visible: true },
		{ field: 'salesCount', label: '판매수', visible: true, render: (value) => numeral(value).format('0,0') },
		{ field: 'salesAmount', label: '판매금액', visible: true, render: (value) => numeral(value).format('0,0') },
	];

	return (
		<div className="mx-auto max-w-screen-lg px-4 py-8">
			<PageTitle>인플루언서별 매출합 통계</PageTitle>

			<div className="mt-6">
				<div className="flex items-center gap-x-4 mb-2">
					<h1 className="text-m font-semibold">월별 매출</h1>
					<MonthWithStep onDtChanged={(dt: Date) => setSelectedMonth(moment(dt).startOf('month').format('YYYY-MM-DD'))} />
				</div>
				<SimpleTable
					data={thisMonthInfluencerStats}
					columns={influencerColumns}
				/>
			</div>

			<div className="mt-6">
				<h1 className="text-m font-semibold">전날 매출</h1>
				<SimpleTable
					data={yesterdayInfluencerStats}
					columns={influencerColumns}
				/>
			</div>
		</div>
	);
};

export default InfluencerStatisticsTotalPage;
