import { Routes, Route, Navigate } from "react-router-dom";
import React from "react";
import MainRoute from "containers/SiteRoute/Main";
import ShopRoute from "containers/SiteRoute/Shop";
import CategoryRoute from "containers/SiteRoute/Category";
import ProductRoute from "containers/SiteRoute/Product";
import OrderRoute from "containers/SiteRoute/Order";

import UserRoute from "containers/SiteRoute/User";
import StaffRoute from "containers/SiteRoute/Staff";
import SellerRoute from "containers/SiteRoute/Seller";
export default () => {
    return (
        <Routes>
            <Route path="/" element={<Navigate to={'/main/home/'} />}></Route>
            <Route path="/main/*" element={<MainRoute />}></Route>
            <Route path="/shop/*" element={<ShopRoute />}></Route>
            <Route path="/product/*" element={<ProductRoute />}></Route>
            <Route path="/order/*" element={<OrderRoute />}></Route>

            <Route path="/user/*" element={<UserRoute />}></Route>
            <Route path="/staff/*" element={<StaffRoute />}></Route>
            <Route path="/seller/*" element={<SellerRoute />}></Route>
            <Route path="/category/*" element={<CategoryRoute />}></Route>
        </Routes>
    )
}