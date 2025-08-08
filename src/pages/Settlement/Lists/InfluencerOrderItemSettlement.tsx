import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useCallback, useEffect, useMemo, useState } from "react";
import { dailyPurchaseColumns } from "./config";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import { useProductParams } from "contexts/ProductParamContext";
import { InfluencerSearchSelect } from "components/Search/influencer-search";

interface FilterParams {
	sellerId?: number;
	productId?: number;

	page: number;
	limit: number;
}

const RANGE_PICKER_OPTIONS = [
	{ label: "모든 날짜", field: "" },
	{ label: "등록일", field: "date" },
];

const InfluencerOrderItemSettlement = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const { productParams: additionalParams, setProductParams: setAdditionalParams } = useProductParams();

	const [selectedInfluencer, setSelectedInfluencer] = useState<any>(null);

	const sentence = `※ 본 페이지에 표시되는 정산 금액은 모두 엔화(JPY) 기준으로 계산됩니다. 실제 정산 시점에는 적용 환율, 환전 수수료 등으로 인해 일부 금액이 달라질 수 있습니다. 따라서 현재 표시된 금액은 참고용 예상 정산 금액으로 확인해주시기 바랍니다.`;

	const formatted = sentence
		.split(".")
		.filter((s) => s.trim() !== "")
		.map((s, i) => (
			<React.Fragment key={i}>
				{s.trim()}.<br />
			</React.Fragment>
		));

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서 구매 정산 목록</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{formatted}</p>
				<p className="text-sm text-gray-500">(상품명 or 주문번호로 검색할 수 있습니다.)</p>
				<InfluencerSearchSelect
					selectedInfluencer={selectedInfluencer}
					onInfluencerChange={(influencer) => {
						setSelectedInfluencer(influencer);
						setAdditionalParams((prev) => ({
							...prev,
							influencerId: influencer ? influencer.influencerId : null,
						}));
					}}
				/>
				<GeneralTaskList
					additionalParams={additionalParams}
					columns={dailyPurchaseColumns}
					filters={[]}
					fetchDataUrl="/order-item-settlements/influencer"
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/order-item-settlements/influencer/export"
					excelFileName="influencer-order-item-settlements-list.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					showSearchInput={false}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default InfluencerOrderItemSettlement;
