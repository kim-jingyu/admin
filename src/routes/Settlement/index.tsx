
import FeeList from "pages/Settlement/Lists/fee";
import React from "react";
import { Routes, Route } from "react-router-dom";

export default () => (
	<Routes>
		<Route index element={<FeeList />} />
		<Route path="fee" element={<FeeList />} />
	</Routes>
);
