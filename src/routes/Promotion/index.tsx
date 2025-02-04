import React from "react";
import { Routes, Route } from "react-router-dom";

import BannerListPage from "pages/Promotion/bannerList";
import BannerEditorPage from "pages/Promotion/bannerEditor";
import CouponListPage from "pages/Promotion/couponList";

export default () => (
	<Routes>
		<Route path="/banner" element={<BannerListPage />}></Route>
		<Route path="/banner/editor/:bannerId" element={<BannerEditorPage />}></Route>
		<Route path="/coupon" element={<CouponListPage />}></Route>
	</Routes>
);
