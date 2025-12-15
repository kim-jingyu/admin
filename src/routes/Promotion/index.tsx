import React from 'react';
import { Route, Routes } from 'react-router-dom';

import BannerListPage from 'pages/Promotion/bannerList';
import BannerEditorPage from 'pages/Promotion/bannerEditor';
import CouponListPage from 'pages/Promotion/couponList';
import BannerTranslationPage from 'pages/Promotion/bannerTranslation';
import PopUpBannerListPage from '../../pages/Promotion/PopUpBannerListPage';
import PopUpBannerEditorPage from '../../pages/Promotion/PopUpBannerEditorPage';

export default () => (
	<Routes>
		<Route
			path="/banner"
			element={<BannerListPage />}
		></Route>
		<Route
			path="/banner/editor/:bannerId"
			element={<BannerEditorPage />}
		></Route>
		<Route
			path="/banner/translation/editor/:bannerId"
			element={<BannerTranslationPage />}
		></Route>
		<Route
			path="/coupon"
			element={<CouponListPage />}
		></Route>
		<Route
			path="/pop-up-banner"
			element={<PopUpBannerListPage />}
		></Route>
		<Route
			path="/pop-up-banner/editor"
			element={<PopUpBannerEditorPage />}
		>
			<Route
				path=":popUpBannerId"
				element={<PopUpBannerEditorPage />}
			></Route>
		</Route>
	</Routes>
);
