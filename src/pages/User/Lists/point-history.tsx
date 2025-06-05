import { AdminClient } from "apis/admin";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import { pointColumn } from "./config";

interface FilterParams {
	page: number;
	limit: number;
}

const PointHistory = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);

	const FILTERS = useMemo(() => {
		return [];
	}, [additionalParams, handleFilterChange]);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>포인트 내역 목록</PageTitle>
				<p style={{ color: "gray", fontSize: "13px" }}>사용자 ID, 고객명, 이메일 검색 가능</p>

				<GeneralTaskList
					columns={pointColumn}
					fetchDataUrl="/settlements"
					filters={FILTERS}
					excelDownloadUrl="/settlements/export"
					excelFileName="settlements-list.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					additionalParams={additionalParams}
					showSearchInput={true}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default PointHistory;
