import React from "react";
import { Routes, Route } from "react-router-dom";

import SalesPage from "pages/Statistics/Sales";

export default () => (
	<Routes>
		<Route path="/sales" element={<SalesPage />}></Route>
	</Routes>
);
