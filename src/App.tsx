import React, { useState } from "react";
import { Routes, Route, Navigate } from "react-router-dom";

import "./App.scss";
import SpinnerMedium from "components/Spinner/Medium";
import AppRoutes from "routes/AppRoutes";

const App: React.FC = () => {
	return (
		<div className="">
			{/* <PublicTopNav></PublicTopNav> */}
			<AppRoutes />  
		</div>
	);
};

export default App;
