import React from "react";
import { Route, Routes } from "react-router-dom";

// import ProductLists from "containers/Store/Product/Lists";

// import CategoryLists from "pages/Category/Lists";
import ProductLists from "pages/Product/Lists";
import ApprovalProductLists from "pages/Product/Lists/approval";
import ProductEditor from "../../../pages/Product/Editor";
import { URI } from "constant/path";
import ProductTranslation from "pages/Product/Translation";

export default () => (
	<Routes>
		<Route path="/editor" element={<ProductEditor />}>
			<Route path=":productId" element={<ProductLists />}></Route>
		</Route>
		<Route path="/lists" element={<ProductLists />}></Route>
		<Route path="/approval" element={<ApprovalProductLists />}></Route>
		<Route path={URI.TRANSLATION_EDITOR}>
			<Route path=":productId" element={<ProductTranslation />}></Route>
		</Route>
	</Routes>
);
