import React from "react";
import { Routes, Route } from "react-router-dom";

import ProfilePage from "pages/Profile";
import PasswordResetPage from "pages/Profile/passwordReset";

export default () => (
	<Routes>
		<Route index element={<ProfilePage />}></Route>
		<Route path="/reset-password" element={<PasswordResetPage />}></Route>
	</Routes>
);
