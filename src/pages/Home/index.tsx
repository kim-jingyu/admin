import React, { useEffect, useState } from 'react';
import authClient from '../../apis/auth';
import logo from 'assets/logo/logo-no-background.png';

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
	commissionInfo: Array<{
		yearMonth: string;
		sellers: Record<string, number>;
	}>;
}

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

	const Card = ({ title, value }: { title: string; value: number | string }) => (
		<div className="bg-white shadow rounded-lg p-6 text-center">
			<h3 className="text-gray-500 text-sm">{title}</h3>
			<p className="text-2xl font-bold text-black">{value ?? 0}</p>
		</div>
	);

	return (
		<div className="mx-auto max-w-screen-lg px-4 py-8">
			{dashboardData ? (
				<div className="space-y-10">
					<div className="text-center">
						<h1 className="text-3xl font-extrabold text-crowdflower drop-shadow-sm tracking-wide">관리자 대시보드</h1>
						<p className="text-sm text-gray-500 mt-1">*최근 30일 데이터 기준</p>
					</div>

					<h2 className="text-xl font-semibold text-gray-800 mb-2">📌 기본 정보</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
						<Card
							title="👥 등록된 Seller 수"
							value={dashboardData.sellerCount}
						/>
						<Card
							title="📦 등록된 상품 수"
							value={dashboardData.allProductsCount}
						/>
						<Card
							title="🛒 판매중인 상품 수"
							value={dashboardData.onSaleProductsCount}
						/>
					</div>

					<h2 className="text-xl font-semibold text-gray-800 mb-2">
						📦 주문 건수 - 총 {totalOrdersCount}건<p className="text-sm text-gray-400 mb-4">*최근 30일 데이터 기준</p>
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
						<Card
							title="⏳ 입금 대기 중(계좌이체)"
							value={dashboardData.paymentWaitingOrdersCount}
						/>
						<Card
							title="⏳ 결제 대기 중(편의점)"
							value={dashboardData.konbiniPreparingOrdersCount}
						/>
						<Card
							title="💳 결제 완료"
							value={dashboardData.paidOrdersCount}
						/>
						<Card
							title="🕓 상품 준비 중"
							value={dashboardData.preparingOrdersCount}
						/>
						<Card
							title="🚚 배송 중"
							value={dashboardData.shippedOrdersCount}
						/>
						<Card
							title="✅ 배송 완료"
							value={dashboardData.deliveredOrdersCount}
						/>
						<Card
							title="🚫 배송 실패"
							value={dashboardData.deliveryFailedOrdersCount}
						/>
						<Card
							title="🏁 구매 확정"
							value={dashboardData.confirmedOrdersCount}
						/>
						<Card
							title="🔁 교환 요청"
							value={dashboardData.exchangedOrdersCount}
						/>
						<Card
							title="📥 반품 요청"
							value={dashboardData.returnedOrdersCount}
						/>
						<Card
							title="❌ 주문 취소"
							value={dashboardData.canceledOrdersCount}
						/>
					</div>

					<h2 className="text-xl font-semibold text-gray-800 mb-2">💰 주문 금액 - 총 {totalOrdersPrice.toLocaleString()}엔</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
						<Card
							title="⏳ 입금 대기 중(계좌이체)"
							value={`${(dashboardData.paymentWaitingOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="⏳ 결제 대기 중(편의점)"
							value={`${(dashboardData.konbiniPreparingOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="💳 결제 금액"
							value={`${(dashboardData.paidOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🕓 상품 준비 중 금액"
							value={`${(dashboardData.preparingOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🚚 배송 중 금액"
							value={`${(dashboardData.shippedOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="✅ 배송 완료 금액"
							value={`${(dashboardData.deliveredOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🚫 배송 실패 금액"
							value={`${(dashboardData.deliveryFailedOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🏁 구매 확정 금액"
							value={`${(dashboardData.confirmedOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🔁 교환 금액"
							value={`${(dashboardData.exchangedOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="📥 반품 금액"
							value={`${(dashboardData.returnedOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="❌ 취소 금액"
							value={`${(dashboardData.canceledOrdersPrice ?? 0).toLocaleString()}엔`}
						/>
					</div>

					<h2 className="text-xl font-semibold text-gray-800 mb-2">
						💰 주문 금액 (배송비 포함) - 총 {totalOrdersPriceWithShippingFee.toLocaleString()}엔
					</h2>
					<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 mb-8">
						<Card
							title="⏳ 입금 대기 중(계좌이체)+배송비"
							value={`${(dashboardData.paymentWaitingOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="⏳ 결제 대기 중(편의점)+배송비"
							value={`${(dashboardData.konbiniPreparingOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="💳 결제 금액+배송비"
							value={`${(dashboardData.paidOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🕓 준비 중 금액+배송비"
							value={`${(dashboardData.preparingOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🚚 배송 중 금액+배송비"
							value={`${(dashboardData.shippedOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="✅ 배송 완료+배송비"
							value={`${(dashboardData.deliveredOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🚫 배송 실패+배송비"
							value={`${(dashboardData.deliveryFailedOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🏁 구매 확정+배송비"
							value={`${(dashboardData.confirmedOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="🔁 교환+배송비"
							value={`${(dashboardData.exchangedOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="📥 반품+배송비"
							value={`${(dashboardData.returnedOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
						<Card
							title="❌ 취소+배송비"
							value={`${(dashboardData.canceledOrdersPriceWithShippingFee ?? 0).toLocaleString()}엔`}
						/>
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
			) : (
				<img
					className="w-auto p-10 mb-10 mx-auto"
					src={logo}
					alt="Logo"
				/>
			)}
		</div>
	);
};

export default Home;
