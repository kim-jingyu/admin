import React from "react";
import { Routes, Route } from "react-router-dom";
import SalesPage from "pages/Statistics/Sales";
import SellerSalesPage from "pages/Statistics/Sales/Seller/SellerStatisticsPage";
import InfluencerSalesPage from "pages/Statistics/Sales/Influencer/InfluencerStatisticsPage";

const StatisticsRoutes = () => (
	<Routes>
		<Route path="/sales/main" element={<SalesPage />}></Route>
		<Route path="/sales/sellers" element={<SellerSalesPage />}></Route>
		<Route path="/sales/influencers" element={<InfluencerSalesPage />}></Route>
	</Routes>
);

export default StatisticsRoutes;
