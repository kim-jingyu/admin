import React from "react";
import { Route, Routes } from "react-router-dom";

import OrderLists from "pages/Order/Lists";
import CancelManagementPage from "pages/Order/Lists/CancelManagementPage";
import ExchangeManagementPage from "pages/Order/Lists/ExchangeManagementPage";
import ReturnManagementPage from "pages/Order/Lists/ReturnManagementPage";
import DeliveryManagementPage from "pages/Order/Lists/DeliveryManagementPage";
import OrderConfirmedPage from "pages/Order/Lists/OrderConfirmedPage";
import PaymentManagementPage from "pages/Order/Lists/PaymentManagementPage";

export default () => (
	<Routes>
		<Route path="/lists" element={<OrderLists />}></Route>
		<Route path="/delivery" element={<DeliveryManagementPage />}></Route>
		<Route path="/confirm" element={<OrderConfirmedPage />}></Route>
		<Route path="/cancel" element={<CancelManagementPage />}></Route>
		<Route path="/return" element={<ReturnManagementPage />}></Route>
		<Route path="/exchange" element={<ExchangeManagementPage />}></Route>
		<Route path="/payment/list" element={<PaymentManagementPage />}></Route>
	</Routes>
);
