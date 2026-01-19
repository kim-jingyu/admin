import React from 'react';
import { Route, Routes } from 'react-router-dom';

import OrderLists from 'pages/Order/Lists';
import CancelManagementPage from 'pages/Order/Lists/CancelManagementPage';
import ExchangeManagementPage from 'pages/Order/Lists/ExchangeManagementPage';
import ReturnManagementPage from 'pages/Order/Lists/ReturnManagementPage';
import DeliveryManagementPage from 'pages/Order/Lists/DeliveryManagementPage';
import OrderConfirmedPage from 'pages/Order/Lists/OrderConfirmedPage';
import PaymentManagementPage from 'pages/Order/Lists/PaymentManagementPage';
import PurchaseManagementPage from 'pages/Order/Lists/PurchaseManagementPage';
import ShippingManagementPage from 'pages/Order/Lists/ShippingManagementPage';
import { ProductParamProvider } from 'contexts/ProductParamContext';
import RedeliveryList from '../../pages/Order/Lists/RedeliveryList';

export default () => (
	<Routes>
		<Route
			path="/lists"
			element={
				<ProductParamProvider>
					<OrderLists />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/purchase"
			element={
				<ProductParamProvider>
					<PurchaseManagementPage />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/process"
			element={
				<ProductParamProvider>
					<ShippingManagementPage />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/delivery"
			element={<DeliveryManagementPage />}
		></Route>

		<Route
			path="/confirm"
			element={
				<ProductParamProvider>
					<OrderConfirmedPage />
				</ProductParamProvider>
			}
		></Route>
		<Route
			path="/cancel"
			element={<CancelManagementPage />}
		></Route>
		<Route
			path="/return"
			element={<ReturnManagementPage />}
		></Route>
		<Route
			path="/exchange"
			element={<ExchangeManagementPage />}
		></Route>
		<Route
			path="/payment/list"
			element={<PaymentManagementPage />}
		></Route>
		<Route
			path="/redelivery"
			element={<RedeliveryList />}
		></Route>
	</Routes>
);
