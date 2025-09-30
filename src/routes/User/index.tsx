import React from "react";
import { Routes, Route } from "react-router-dom";

import UserLists from "pages/User/Lists";
import PointHistory from "pages/User/Lists/point-history";
import ReviewManagement from "../../pages/User/Lists/review-management";
import ReviewWriteForm from "../../pages/User/Lists/review-write-form";

export default () => (
	<Routes>
		{/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
		<Route path="/lists" element={<UserLists />}></Route>
		<Route path="/point-history" element={<PointHistory />}></Route>
        <Route path="/review/management" element={<ReviewManagement />}></Route>
        <Route path="/review/write" element={<ReviewWriteForm />}></Route>
	</Routes>
);
