import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import React, { useCallback, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import PagingTable from 'components/Table/Paging';
import authClient from 'apis/axios/auth';
import { toast } from 'react-toastify';
import { formatDateTime, formatYen } from 'components/Table/Simple/presets';
import { ellipsisString } from 'utils/strUtil';

const APPROVAL_PENDING = 'APPROVAL_PENDING';

const PreSaleProductApprovalListPage = () => {
	const navigate = useNavigate();
	const [refreshKey, setRefreshKey] = useState(String(Date.now()));

	const columns = useMemo(
		() => [
			{
				field: 'preSaleProductId',
				label: '예약상품 ID',
				visible: true,
				align: 'center' as const,
				render: (value: number, _field: string, row: any) => (
					<button
						type="button"
						className="text-rose-600 hover:underline font-medium"
						onClick={() => navigate(`/product/pre-sale-product/approval/${row.preSaleProductId}`)}
					>
						{value}
					</button>
				),
			},
			{
				field: 'product.name',
				label: '상품명',
				visible: true,
				render: (_: unknown, __: string, row: any) => ellipsisString(row.product?.name ?? '-', 20),
			},
			{
				field: 'product.seller',
				label: '판매자',
				visible: true,
				render: (_: unknown, __: string, row: any) => row.product?.seller?.name ?? '-',
			},
			{
				field: 'startDate',
				label: '예약 시작',
				visible: true,
				render: (value: string) => formatDateTime(value),
			},
			{
				field: 'endDate',
				label: '예약 종료',
				visible: true,
				render: (value: string) => formatDateTime(value),
			},
			{
				field: 'discountPrice',
				label: '할인가',
				visible: true,
				align: 'right' as const,
				render: (value: number) => formatYen(value),
			},
			{
				field: 'scheduledShipmentDate',
				label: '배송 예정일 문구',
				visible: true,
				render: (_value: string, _: string, row: any) => ellipsisString((row.scheduledShipmentDate ?? '').replace(/\n/g, ' '), 24),
			},
		],
		[navigate],
	);

	const fetchData = useCallback(async (page: number, limit: number) => {
		try {
			const params = { page, limit, approvalStatus: APPROVAL_PENDING };
			const res = await authClient.get('/pre-sale-products', { params });
			return {
				items: res.data?.data?.items ?? [],
				page,
				total: res.data?.data?.total ?? 0,
			};
		} catch (err) {
			toast.error('검수 대기 목록을 불러오는데 실패했습니다.');
			return { items: [], page, total: 0 };
		}
	}, []);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>예약상품 검수</PageTitle>
				<p className="text-sm text-gray-600 mb-4">
					승인 대기 중인 예약 상품을 검수합니다. 행의 예약상품 ID를 클릭하면 검수 화면으로 이동합니다.
				</p>
				<PagingTable
					columns={columns}
					fetchData={fetchData}
					refreshKey={refreshKey}
					windowSize={20}
				/>
			</div>
		</Card>
	);
};

export default PreSaleProductApprovalListPage;
