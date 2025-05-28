import OrderItemSettlement from "pages/Settlement/Lists/OrderItemSettlement";
import SettlementHistory from "pages/Settlement/Lists/SettlementHistory";
import React from "react";
import { Routes, Route } from "react-router-dom";

export default () => (
	<Routes>
		<Route path="/history" element={<SettlementHistory />} />
		<Route path="/status" element={<OrderItemSettlement />} />
	</Routes>
);
