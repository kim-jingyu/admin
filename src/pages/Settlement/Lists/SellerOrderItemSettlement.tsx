import { AdminClient } from 'apis/admin';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { orderItemSettlementColumns, settlementColumns } from './config';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import authClient from 'apis/axios/auth';
import { useProductParams } from 'contexts/ProductParamContext';
import { SellerSearchSelect } from 'components/Search/seller-search';

interface FilterParams {
	sellerId?: number;
	productId?: number;

	page: number;
	limit: number;
}

const RANGE_PICKER_OPTIONS = [
	{ label: '모든 날짜', field: '' },
	{ label: '등록일', field: 'date' },
];

const SellerOrderItemSettlement = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const { productParams: additionalParams, setProductParams: setAdditionalParams } = useProductParams();
	const [categoryInfos, setCategoryInfos] = useState([]);
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);
	const [selectedSeller, setSelectedSeller] = useState<any>(null);
	useEffect(() => {
		authClient
			.get('/categories/root')
			.then((response) => {
				setCategoryInfos(response.data.data.items);
			})
			.catch((error) => {
				console.error('Failed to fetch categories:', error);
				toast.error('카테고리 정보를 불러오는데 실패했습니다.');
			});
	}, []);

	const FILTERS = useMemo(() => {
		const categoryOptions = [
			{ name: '모든 카테고리', value: '' },
			...categoryInfos.map((category: any) => ({
				name: category.name,
				value: category.categoryId,
			})),
		];
		return [
			{
				label: '카테고리',
				field: 'categoryId',
				items: categoryOptions,
				onChange: (value: string) => handleFilterChange({ categoryId: value }),
				value: additionalParams?.categoryId ?? '',
			},
		];
	}, [categoryInfos, additionalParams, handleFilterChange]);

	const sentence = `※ 본 페이지에 표시되는 정산 금액은 모두 엔화(JPY) 기준으로 계산됩니다. 실제 정산 시점에는 적용 환율, 환전 수수료 등으로 인해 일부 금액이 달라질 수 있습니다. 따라서 현재 표시된 금액은 참고용 예상 정산 금액으로 확인해주시기 바랍니다.`;

	const formatted = sentence
		.split('.')
		.filter((s) => s.trim() !== '')
		.map((s, i) => (
			<React.Fragment key={i}>
				{s.trim()}.<br />
			</React.Fragment>
		));

	return (
		<Card>
			<div className="p-3">
				<PageTitle>셀러 구매 정산 목록</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{formatted}</p>
				<p className="text-sm text-gray-500">(상품명 or 주문번호로 검색할 수 있습니다.)</p>
				<SellerSearchSelect
					selectedSeller={selectedSeller}
					onSellerChange={(seller) => {
						setSelectedSeller(seller);
						setAdditionalParams((prev) => ({
							...prev,
							sellerId: seller ? seller.sellerId : null,
						}));
					}}
				/>
				<GeneralTaskList
					additionalParams={additionalParams}
					columns={orderItemSettlementColumns}
					fetchDataUrl="/order-item-settlements"
					filters={FILTERS}
					rangePickerOptions={RANGE_PICKER_OPTIONS}
					excelDownloadUrl="/order-item-settlements/export"
					excelFileName="order-item-settlements-list.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
				></GeneralTaskList>
			</div>
		</Card>
	);
};

export default SellerOrderItemSettlement;
