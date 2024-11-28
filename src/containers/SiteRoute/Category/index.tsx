import { URI } from "constant/path";
import CategoryList from "pages/Category/List";
import CategorySort from "pages/Category/List/sort";
import React from "react";
import { Route, Routes } from "react-router-dom";

export default () => (
	<Routes>
		<Route path={URI.LIST} element={<CategoryList />}></Route>
		<Route path={URI.SORT} element={<CategorySort />}></Route>
	</Routes>
);
