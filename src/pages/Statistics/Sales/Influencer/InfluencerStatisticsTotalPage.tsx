import authClient from "apis/auth";
import { AxiosError } from "axios";
import SimpleTable from "components/Table/Simple";
import PageTitle from "components/Title/Page";
import numeral from "numeral";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";
import { SelectItem } from "components/Form/Select";

interface Influencer {
	influencerId: string;
	influencerName: string;
}

const InfluencerSalesTotalPage = () => {
	const [yesterdayInfluencerStats, setYesterdayInfluencerStats] = useState<any[]>([]);
	const [thisMonthInfluencerStats, setThisMonthInfluencerStats] = useState<any[]>([]);

	useEffect(() => {
		getYesterdayInfluencerStatistics();
		getThisMonthInfluencersTotalStatistics();
	}, []);

	const getYesterdayInfluencerStatistics = async () => {
		try {
			const response = await authClient.get("/statistics/influencers/yesterday");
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
			const response = await authClient.get("/statistics/influencers/this-month/total");
			setThisMonthInfluencerStats(response.data.data ?? []);
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(error.message);
			}
		}
	};

	const influencerColumns = [
		{ field: "influencerName", label: "인플루언서명", visible: true },
		{ field: "salesCount", label: "판매수", visible: true, render: (value) => numeral(value).format("0,0") },
		{ field: "salesAmount", label: "판매금액", visible: true, render: (value) => numeral(value).format("0,0") },
	];

	return (
		<div className="mx-auto max-w-screen-lg px-4 py-8">
			<PageTitle>인플루언서별 매출합 통계</PageTitle>

			<div className="mb-6">
				<h1 className="text-m font-semibold">이번달 매출합</h1>
				<SimpleTable data={thisMonthInfluencerStats} columns={influencerColumns} />
			</div>

			<div>
				<h1 className="text-m font-semibold">전날 매출</h1>
				<SimpleTable data={yesterdayInfluencerStats} columns={influencerColumns} />
			</div>
		</div>
	);
};

export default InfluencerSalesTotalPage;