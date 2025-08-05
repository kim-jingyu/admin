import React from "react";
import { Routes, Route } from "react-router-dom";
import SellerSalesPage from "pages/Statistics/Sales/Seller/SellerStatisticsPage";
import InfluencerSalesPage from "pages/Statistics/Sales/Influencer/InfluencerStatisticsPage";
import ProductStatisticsPage from "pages/Statistics/Sales/Product/ProductStatisticsPage";

const StatisticsRoutes = () => (
	<Routes>
		<Route path="/sales/products" element={<ProductStatisticsPage />}></Route>
		<Route path="/sales/sellers" element={<SellerSalesPage />}></Route>
		<Route path="/sales/influencers" element={<InfluencerSalesPage />}></Route>
	</Routes>
);

export default StatisticsRoutes;
