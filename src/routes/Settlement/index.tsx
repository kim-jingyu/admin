import { ProductParamProvider } from "contexts/ProductParamContext";
import OrderItemSettlement from "pages/Settlement/Lists/OrderItemSettlement";
import SettlementHistory from "pages/Settlement/Lists/SettlementHistory";
import React from "react";
import { Routes, Route } from "react-router-dom";

export default () => (
	<Routes>
		<Route
			path="/history"
			element={
				<ProductParamProvider>
					<SettlementHistory />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/status"
			element={
				<ProductParamProvider>
					<OrderItemSettlement />
				</ProductParamProvider>
			}
		/>
	</Routes>
);
