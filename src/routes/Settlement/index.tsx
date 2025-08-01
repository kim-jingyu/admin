import { ProductParamProvider } from "contexts/ProductParamContext";
import InfluencerSettlementHistory from "pages/Settlement/Lists/InfluencerSettlementHistory";
import InfluencerOrderItemSettlement from "pages/Settlement/Lists/InfluencerOrderItemSettlement";
import SellerOrderItemSettlement from "pages/Settlement/Lists/SellerOrderItemSettlement";
import SellerSettlementHistory from "pages/Settlement/Lists/SellerSettlementHistory";
import React from "react";
import { Routes, Route } from "react-router-dom";

export default () => (
	<Routes>
		<Route
			path="/seller/purchase"
			element={
				<ProductParamProvider>
					<SellerOrderItemSettlement />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/seller/monthly"
			element={
				<ProductParamProvider>
					<SellerSettlementHistory />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/influencer/purchase"
			element={
				<ProductParamProvider>
					<InfluencerOrderItemSettlement />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/influencer/monthly"
			element={
				<ProductParamProvider>
					<InfluencerSettlementHistory />
				</ProductParamProvider>
			}
		/>
	</Routes>
);
