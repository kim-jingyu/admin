import React, { useEffect, useState } from 'react';
import authClient from '../../apis/auth';
import logo from 'assets/logo/logo-no-background.png';

const Home = () => {
    const [dashboardData, setDashboardData] = useState<null | {
        sellerCount: number;
        allProductsCount: number;
        onSaleProductsCount: number;
        paidOrdersCount: number;
        paidOrdersPrice: number;
        commissionInfo: Array<{
            yearMonth: string;
            sellers: Record<string, number>;
        }>;
    }>(null);

    useEffect(() => {
        getDashboard();
    }, []);

    const getDashboard = async () => {
        try {
            const response = await authClient.get('/dashboard');
            console.log(` = ${response.data.sellerCount}`);
            setDashboardData(response.data.data);
        } catch (error) {
            console.error('Dashboard fetch error:', error);
        }
    };

    return (
        <div className="mx-auto max-w-screen-lg px-4 py-8">
            {dashboardData ? (
                <div className="space-y-10">
                    <div className="text-center">
                        <h1 className="text-3xl font-extrabold text-crowdflower drop-shadow-sm tracking-wide">
                            관리자 대시보드
                        </h1>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
                        <div className="bg-white shadow rounded-lg p-6 text-center">
                            <h3 className="text-gray-500 text-sm">등록된 Seller 수</h3>
                            <p className="text-2xl font-bold text-black">{dashboardData.sellerCount ?? 0}</p>
                        </div>
                        <div className="bg-white shadow rounded-lg p-6 text-center">
                            <h3 className="text-gray-500 text-sm">등록된 상품 수</h3>
                            <p className="text-2xl font-bold text-black">{dashboardData.allProductsCount ?? 0}</p>
                        </div>
                        <div className="bg-white shadow rounded-lg p-6 text-center">
                            <h3 className="text-gray-500 text-sm">판매중인 상품 수</h3>
                            <p className="text-2xl font-bold text-black">{dashboardData.onSaleProductsCount ?? 0}</p>
                        </div>
                        <div className="bg-white shadow rounded-lg p-6 text-center">
                            <h3 className="text-gray-500 text-sm">결제 건수</h3>
                            <p className="text-2xl font-bold text-black">{dashboardData.paidOrdersCount ?? 0}</p>
                        </div>
                        <div className="bg-white shadow rounded-lg p-6 text-center col-span-1 sm:col-span-2 md:col-span-1">
                            <h3 className="text-gray-500 text-sm">결제 금액</h3>
                            <p className="text-2xl font-bold text-black">{(dashboardData.paidOrdersPrice ?? 0).toLocaleString()}원</p>
                        </div>
                    </div>

                    <div>
                        <h2 className="text-xl font-bold text-gray-800 mb-4">💼 수수료 현황</h2>
                        <div className="grid gap-4 md:grid-cols-2">
                            {dashboardData.commissionInfo?.map(({ yearMonth, sellers }) => (
                                <div key={yearMonth} className="bg-white border rounded-lg p-4 shadow-sm">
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
                <img className="w-auto p-10 mb-10 mx-auto" src={logo} alt="Logo" />
            )}
        </div>
    );
};

export default Home;