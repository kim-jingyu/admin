import React from "react";
import { Route, Routes } from "react-router-dom";

import ProductEditor from "containers/Store/Product/Editor";
// import ProductLists from "containers/Store/Product/Lists";

// import CategoryLists from "pages/Category/Lists";
import ProductLists from "pages/Product/Lists";
import ApprovalProductLists from "pages/Product/Lists/approval";

export default () => (
	<Routes>
		<Route path="/editor" element={<ProductEditor />}>
			<Route path=":productId" element={<ProductLists />}></Route>
		</Route>
		<Route path="/lists" element={<ProductLists />}></Route>
		<Route path="/translation" element={<ProductLists />}></Route>
		<Route path="/approval" element={<ApprovalProductLists />}></Route>
	</Routes>
);
