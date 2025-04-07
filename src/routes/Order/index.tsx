import React from "react";
import { Route, Routes } from "react-router-dom";

import OrderLists from "pages/Order/Lists";
import CancelManagementPage from "pages/Order/Lists/CancelManagementPage";
import ExchangeManagementPage from "pages/Order/Lists/ExchangeManagementPage";
import ReturnManagementPage from "pages/Order/Lists/ReturnManagementPage";

export default () => (
	<Routes>
		<Route path="/lists" element={<OrderLists />}></Route>
		<Route path="/cancel" element={<CancelManagementPage />}></Route>
		<Route path="/return" element={<ReturnManagementPage />}></Route>
		<Route path="/exchange" element={<ExchangeManagementPage />}></Route>
	</Routes>
);
