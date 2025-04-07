import React from "react";
import { Routes, Route } from "react-router-dom";

import OrderLists from "pages/Order/Lists";
import CancelManagementPage from "pages/Order/Lists/CancelManagementPage";

export default () => (
	<Routes>
		<Route path="/lists" element={<OrderLists />}></Route>
		<Route path="/cancel" element={<CancelManagementPage />}></Route>
	</Routes>
);
