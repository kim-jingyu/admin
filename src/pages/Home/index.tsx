import React, { useEffect, useState } from 'react';
import authClient from '../../apis/axios/auth';
import logo from 'assets/logo/logo-no-background.png';
import StatCard from '../../components/Card/StatCard';
import StatusGroupCard from '../../components/Card/StatusGroupCard';

interface DashboardData {
	sellerCount: number;
	allProductsCount: number;
	onSaleProductsCount: number;
	paidOrdersCount: number;
	deliveredOrdersCount: number;
	canceledOrdersCount: number;
	confirmedOrdersCount: number;
	exchangedOrdersCount: number;
	shippedOrdersCount: number;
	returnedOrdersCount: number;
	preparingOrdersCount: number;
	deliveryFailedOrdersCount: number;
	paymentWaitingOrdersCount: number;
	konbiniPreparingOrdersCount: number;
	paidOrdersPrice: number;
	preparingOrdersPrice: number;
	deliveryFailedOrdersPrice: number;
	shippedOrdersPrice: number;
	deliveredOrdersPrice: number;
	returnedOrdersPrice: number;
	canceledOrdersPrice: number;
	exchangedOrdersPrice: number;
	confirmedOrdersPrice: number;
	paymentWaitingOrdersPrice: number;
	konbiniPreparingOrdersPrice: number;
	paidOrdersPriceWithShippingFee: number;
	preparingOrdersPriceWithShippingFee: number;
	deliveryFailedOrdersPriceWithShippingFee: number;
	shippedOrdersPriceWithShippingFee: number;
	deliveredOrdersPriceWithShippingFee: number;
	returnedOrdersPriceWithShippingFee: number;
	canceledOrdersPriceWithShippingFee: number;
	exchangedOrdersPriceWithShippingFee: number;
	confirmedOrdersPriceWithShippingFee: number;
	paymentWaitingOrdersPriceWithShippingFee: number;
	konbiniPreparingOrdersPriceWithShippingFee: number;
	creditCardPrice: number;
	creditCardCount: number;
	creditCardPaymentRatio: number;
	bankTransferPrice: number;
	bankTransferCount: number;
	bankTransferPaymentRatio: number;
	konbiniPrice: number;
	konbiniCount: number;
	konbiniPaymentRatio: number;
	commissionInfo: Array<{
		yearMonth: string;
		sellers: Record<string, number>;
	}>;
}

const STATUS_CONFIG = [
	{ key: 'paymentWaiting', label: '입금 대기 (계좌)', icon: '⏳', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
	{ key: 'konbiniPreparing', label: '결제 대기 (편의점)', icon: '🏪', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
	{ key: 'paid', label: '결제 완료', icon: '💳', color: 'bg-blue-50 text-blue-700 border-blue-200' },
	{ key: 'preparing', label: '상품 준비 중', icon: '📦', color: 'bg-indigo-50 text-indigo-700 border-indigo-200' },
	{ key: 'shipped', label: '배송 중', icon: '🚚', color: 'bg-purple-50 text-purple-700 border-purple-200' },
	{ key: 'delivered', label: '배송 완료', icon: '✅', color: 'bg-green-50 text-green-700 border-green-200' },
	{ key: 'confirmed', label: '구매 확정', icon: '🏁', color: 'bg-green-100 text-green-800 border-green-300' },
	{ key: 'deliveryFailed', label: '배송 실패', icon: '🚫', color: 'bg-red-50 text-red-700 border-red-200' },
	{ key: 'exchanged', label: '교환 요청', icon: '🔁', color: 'bg-orange-50 text-orange-700 border-orange-200' },
	{ key: 'returned', label: '반품 요청', icon: '📥', color: 'bg-orange-50 text-orange-700 border-orange-200' },
	{ key: 'canceled', label: '주문 취소', icon: '❌', color: 'bg-gray-100 text-gray-700 border-gray-200' },
];

const PAYMENT_CONFIG = [
	{ key: 'creditCard', label: '신용 카드 결제', icon: '💳', color: 'bg-blue-50 text-blue-700 border-blue-200' },
	{ key: 'bankTransfer', label: '계좌 이체', icon: '🏧', color: 'bg-yellow-50 text-yellow-700 border-yellow-200' },
	{ key: 'konbini', label: '편의점 결제', icon: '🏪', color: 'bg-purple-50 text-purple-700 border-purple-200' },
];

const Home = () => {
	const [dashboardData, setDashboardData] = useState<DashboardData | null>(null);
	const [totalOrdersCount, setTotalOrdersCount] = useState<number>();
	const [totalOrdersPrice, setTotalOrdersPrice] = useState<number>();
	const [totalOrdersPriceWithShippingFee, setTotalOrdersPriceWithShippingFee] = useState<number>();

	useEffect(() => {
		getDashboard();
	}, []);

	const makeTotalData = (dashboardResponse) => {
		const orderStatuses = ['paid', 'preparing', 'shipped', 'delivered', 'confirmed'];

		const totalOrdersCount = orderStatuses.reduce((sum, status) => sum + Number(dashboardResponse?.[`${status}OrdersCount`] ?? 0), 0);

		const totalOrdersPrice = orderStatuses.reduce((sum, status) => sum + Number(dashboardResponse?.[`${status}OrdersPrice`] ?? 0), 0);

		const totalOrdersPriceWithShippingFee = orderStatuses.reduce(
			(sum, status) => sum + Number(dashboardResponse?.[`${status}OrdersPriceWithShippingFee`] ?? 0),
			0,
		);

		setTotalOrdersCount(totalOrdersCount);
		setTotalOrdersPrice(totalOrdersPrice);
		setTotalOrdersPriceWithShippingFee(totalOrdersPriceWithShippingFee);
	};

	const getDashboard = async () => {
		try {
			const response = await authClient.get('/dashboard');
			const dashboardResponse = response.data.data;
			makeTotalData(dashboardResponse);
			setDashboardData(dashboardResponse);
		} catch (error) {
			console.error('Dashboard fetch error:', error);
		}
	};

	const formatCurrency = (amount) => `${(amount ?? 0).toLocaleString()}엔`;

	if (!dashboardData) {
		return (
			<div className="flex flex-col items-center justify-center min-h-[60vh] text-gray-400">
				<img
					className="w-32 mb-4 opacity-50"
					src={logo}
					alt="Loading..."
				/>
				<p>데이터를 불러오는 중입니다...</p>
			</div>
		);
	}

	return (
		<div className="mx-auto max-w-7xl px-4 py-10 bg-gray-50 min-h-screen font-sans">
			<div className="flex flex-col md:flex-row md:items-end justify-between mb-8 gap-4">
				<div>
					<h1 className="text-3xl font-extrabold text-gray-900 tracking-tight">관리자 대시보드</h1>
					<p className="text-gray-500 mt-1 text-sm">현재 비즈니스 현황을 한눈에 확인하세요.</p>
				</div>
				<div className="bg-white px-4 py-2 rounded-full border border-gray-200 shadow-sm text-sm text-gray-600 font-medium flex items-center gap-2">
					<span>📅 데이터 기준: 최근 30일</span>
				</div>
			</div>

			<div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-10">
				<StatCard
					title="등록된 Seller"
					value={`${dashboardData.sellerCount}명`}
					icon="👥"
					iconBg="bg-blue-100 text-blue-600"
					description="현재 활동 중인 파트너"
					highlight={undefined}
				/>
				<StatCard
					title="전체 상품 수"
					value={`${dashboardData.allProductsCount}개`}
					icon="📦"
					iconBg="bg-indigo-100 text-indigo-600"
					description={`판매중: ${dashboardData.onSaleProductsCount}개`}
					highlight={undefined}
				/>
				<StatCard
					title="총 주문 건수"
					value={`${totalOrdersCount}건`}
					icon="🛒"
					iconBg="bg-emerald-100 text-emerald-600"
					description="최근 30일 누적"
					highlight={undefined}
				/>
				<StatCard
					title="총 매출액 (배송비 포함)"
					value={formatCurrency(totalOrdersPriceWithShippingFee)}
					icon="💰"
					iconBg="bg-orange-100 text-orange-600"
					description={`순수 주문액: ${formatCurrency(totalOrdersPrice)}`}
					highlight
				/>
			</div>

			<div className="mb-12">
				<h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">📊 주문 상태별 현황</h2>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
					{STATUS_CONFIG.map((status) => {
						const count = dashboardData[`${status.key}OrdersCount`];
						const price = dashboardData[`${status.key}OrdersPrice`];
						const priceWithShip = dashboardData[`${status.key}OrdersPriceWithShippingFee`];

						return (
							<StatusGroupCard
								key={status.key}
								config={status}
								count={count}
								price={price}
								priceWithShip={priceWithShip}
							/>
						);
					})}
				</div>
			</div>

			<div className="mb-12">
				<h2 className="text-xl font-bold text-gray-800 mb-5 flex items-center gap-2">📊 구매 확정 건들 대상 결제 통계</h2>

				<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
					{PAYMENT_CONFIG.map((status) => {
						const count = dashboardData[`${status.key}Count`];
						const price = dashboardData[`${status.key}Price`];
						const rawPaymentRatio = dashboardData[`${status.key}PaymentRatio`];
						const paymentRatio = rawPaymentRatio ? `${Number(rawPaymentRatio) * 100}%` : undefined;

						return (
							<StatusGroupCard
								key={status.key}
								config={status}
								count={count}
								price={price}
								paymentRatio={paymentRatio}
							/>
						);
					})}
				</div>
			</div>

			<div>
				<h2 className="text-xl font-bold text-gray-800 mb-4">
					💼 수수료 현황
					<p className="text-sm text-gray-400 mb-4">*최근 4개월 데이터 기준</p>
				</h2>
				<div className="grid gap-4 md:grid-cols-2">
					{dashboardData.commissionInfo?.map(({ yearMonth, sellers }) => (
						<div
							key={yearMonth}
							className="bg-white border rounded-lg p-4 shadow-sm"
						>
							<h3 className="font-semibold text-black mb-2">📅 {yearMonth}</h3>
							<ul className="text-sm text-gray-700 space-y-1">
								{Object.entries(sellers)
									.sort(([a], [b]) => a.localeCompare(b))
									.map(([seller, rate]) => (
										<li key={seller}>
											<span className="font-medium">{seller}</span>: {rate}%
										</li>
									))}
							</ul>
						</div>
					)) ?? <p>No commission data</p>}
				</div>
			</div>
		</div>
	);
};

export default Home;
