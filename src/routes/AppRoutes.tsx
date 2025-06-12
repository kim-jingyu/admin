// src/routes/AppRoutes.tsx
import { UserProvider } from "contexts/UserProvider";
import React from "react";
import PrivateRoute from "./PrivateRoute";

import PublicSideNav from "containers/SideNav/public";
import Login from "features/auth/Login";
import { Navigate, Route, Routes } from "react-router-dom";
import MainRoute from "routes/Main";
import ShopRoute from "routes/Shop";
import CategoryRoute from "routes/Category";
import ProductRoute from "routes/Product";
import PromotionRoute from "routes/Promotion";
import ProfileRoute from "routes/Profile";
import OrderRoute from "routes/Order";
import SettlementRoute from "routes/Settlement";

import UserRoute from "routes/User";
import SellerRoute from "routes/Seller";
import InfluencerRoute from "routes/Influencer";
import AdminRoute from "routes/Admin";
import StatisticsRoute from "routes/Statistics";

const AppRoutes: React.FC = () => {
	return (
		<UserProvider>
			<div className="main-container">
				<PrivateRoute>
					<PublicSideNav></PublicSideNav>
				</PrivateRoute>
				<div className="main-content">
					<Routes>
						<Route path="/login" element={<Login />} />
						{/* <PrivateRoute> */}
						<Route path="/" element={<Navigate to={"/main/home/"} />}></Route>
						<Route
							path="/main/*"
							element={
								<PrivateRoute>
									<MainRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/shop/*"
							element={
								<PrivateRoute>
									<ShopRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/product/*"
							element={
								<PrivateRoute>
									<ProductRoute />
								</PrivateRoute>
							}
						></Route>

						<Route
							path="/user/*"
							element={
								<PrivateRoute>
									<UserRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/admin/*"
							element={
								<PrivateRoute>
									<AdminRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/seller/*"
							element={
								<PrivateRoute>
									<SellerRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/influencer/*"
							element={
								<PrivateRoute>
									<InfluencerRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/category/*"
							element={
								<PrivateRoute>
									<CategoryRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/promotion/*"
							element={
								<PrivateRoute>
									<PromotionRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/settlement/*"
							element={
								<PrivateRoute>
									<SettlementRoute />
								</PrivateRoute>
							}
						></Route>

						{/* <Route path="/banner/:bannerId" element={<BannerEditorPage />}></Route> */}
						<Route
							path="/profile/*"
							element={
								<PrivateRoute>
									<ProfileRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/order/*"
							element={
								<PrivateRoute>
									<OrderRoute />
								</PrivateRoute>
							}
						></Route>
						<Route
							path="/statistics/*"
							element={
								<PrivateRoute>
									<StatisticsRoute />
								</PrivateRoute>
							}
						></Route>
					</Routes>
				</div>
			</div>
		</UserProvider>
	);
};

export default AppRoutes;
