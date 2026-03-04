import React from 'react';
import { Route, Routes } from 'react-router-dom';
import SellerStatisticsPage from 'pages/Statistics/Sales/Seller/SellerStatisticsPage';
import InfluencerStatisticsPage from 'pages/Statistics/Sales/Influencer/InfluencerStatisticsPage';
import ProductStatisticsPage from 'pages/Statistics/Sales/Product/ProductStatisticsPage';
import SellerStatisticsTotalPage from 'pages/Statistics/Sales/Seller/SellerStatisticsTotalPage';
import InfluencerStatisticsTotalPage from 'pages/Statistics/Sales/Influencer/InfluencerStatisticsTotalPage';
import WholeStatisticsPage from '../../pages/Statistics/Sales/Whole/WholeStatisticsPage';

const StatisticsRoutes = () => (
	<Routes>
		<Route
			path="/sales/whole"
			element={<WholeStatisticsPage />}
		></Route>
		<Route
			path="/sales/products"
			element={<ProductStatisticsPage />}
		></Route>
		<Route
			path="/sales/sellers"
			element={<SellerStatisticsPage />}
		></Route>
		<Route
			path="/sales/seller-total"
			element={<SellerStatisticsTotalPage />}
		></Route>
		<Route
			path="/sales/influencers"
			element={<InfluencerStatisticsPage />}
		></Route>
		<Route
			path="/sales/influencer-total"
			element={<InfluencerStatisticsTotalPage />}
		></Route>
	</Routes>
);

export default StatisticsRoutes;
