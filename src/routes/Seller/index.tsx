import React from "react";
import { Routes, Route } from "react-router-dom";

import SellerList from "pages/Seller/Lists";
import SellerTranslation from "pages/Seller/Translation";
import { URI } from "common/path";
import ManagerList from "pages/Seller/Lists/manager";
import SellerProfile from "pages/Seller/Profile";

export default () => (
	<Routes>
		{/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
		<Route path="/:sellerId/profile" element={<SellerProfile />} />
		<Route path={URI.LIST} element={<SellerList />}></Route>
		<Route path={URI.MANAGER_LIST} element={<ManagerList />}></Route>
		{/* <Route path="/translation/editor" element={<SellerTranslation />}> */}
		<Route path={URI.TRANSLATION_EDITOR}>
			<Route path=":sellerId" element={<SellerTranslation />}></Route>
		</Route>
	</Routes>
);
