import { URI } from "common/path";
import CategoryInfoEditorPage from "pages/Category/categoryInfoEditorPage";
import CategoryEditor from "pages/Category/Editor";
import CategoryList from "pages/Category/List";
import CategorySort from "pages/Category/List/sort";
import React from "react";
import { Route, Routes } from "react-router-dom";

export default () => (
	<Routes>
		<Route path={URI.LIST} element={<CategoryList />}></Route>
		<Route path={URI.SORT} element={<CategorySort />}></Route>
		<Route path={URI.EDITOR}>
			<Route path=":categoryId" element={<CategoryEditor />}></Route>
		</Route>
		<Route path={"info" + URI.EDITOR}>
			<Route path=":categoryId" element={<CategoryInfoEditorPage />}></Route>
		</Route>
	</Routes>
);
