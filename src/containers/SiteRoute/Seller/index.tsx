import React from "react";
import { Routes, Route } from "react-router-dom";

import SellerList from "pages/Seller/Lists";
import SellerTranslation from "pages/Seller/Translation";
import { URI } from "constant/path";
import ManagerList from "pages/Seller/Lists/manager";

export default () => (
	<Routes>
		{/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
		<Route path={URI.LIST} element={<SellerList />}></Route>
		<Route path={URI.MANAGER_LIST} element={<ManagerList />}></Route>
		{/* <Route path="/translation/editor" element={<SellerTranslation />}> */}
		<Route path={URI.TRANSLATION_EDITOR}>
			<Route path=":sellerId" element={<SellerTranslation />}></Route>
		</Route>
	</Routes>
);
