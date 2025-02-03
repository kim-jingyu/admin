import React from "react";
import { Routes, Route } from "react-router-dom";

import OrderLists from "pages/Order/Lists";

export default () => (
	<Routes>
		<Route path="/lists" element={<OrderLists />}></Route>
	</Routes>
);
