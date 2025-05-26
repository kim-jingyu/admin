import React from "react";
import { Routes, Route } from "react-router-dom";

import SellerList from "pages/Seller/Lists";
import SellerTranslation from "pages/Seller/Translation";
import { URI } from "common/path";
import ManagerList from "pages/Seller/Lists/manager";
import SellerProfile from "pages/Seller/Profile";
import EditSellerProfile from "pages/Seller/Profile/editor";
import SellerShippingEditor from "pages/Seller/Profile/shippingEditor";
import FeeList from "pages/Seller/Lists/fee";

export default () => (
	<Routes>
		{/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
		<Route path={URI.SELLER_PROFILE} element={<SellerProfile />} />
		<Route path={URI.SELLER_PROFILE_SHIPPING_EDITOR} element={<SellerShippingEditor />} />
		<Route path={URI.EDITOR} element={<EditSellerProfile />} />
		<Route path={URI.SELLER_PROFILE_EDITOR} element={<EditSellerProfile />} />
		<Route path={URI.LIST} element={<SellerList />}></Route>
		<Route path={URI.MANAGER_LIST} element={<ManagerList />}></Route>
		{/* <Route path="/translation/editor" element={<SellerTranslation />}> */}
		<Route path={URI.TRANSLATION_EDITOR}>
			<Route path=":sellerId" element={<SellerTranslation />}></Route>
		</Route>
		<Route path="fee" element={<FeeList />} />
	</Routes>
);
