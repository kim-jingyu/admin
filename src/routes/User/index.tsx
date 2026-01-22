import React from 'react';
import { Route, Routes } from 'react-router-dom';

import UserLists from 'pages/User/Lists';
import PointHistory from 'pages/User/Lists/point-history';
import ReviewManagement from '../../pages/User/Lists/review-management';
import ReviewEditor from '../../pages/User/Editor/review-editor';

export default () => (
	<Routes>
		<Route
			path="/lists"
			element={<UserLists />}
		></Route>
		<Route
			path="/point-history"
			element={<PointHistory />}
		></Route>
		<Route
			path="/review/management"
			element={<ReviewManagement />}
		></Route>
		<Route
			path="/review/editor"
			element={<ReviewEditor />}
		></Route>
		<Route
			path="/review/editor/:reviewId"
			element={<ReviewEditor />}
		></Route>
	</Routes>
);
