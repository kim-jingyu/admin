import React from "react";
import { Route, Routes } from "react-router-dom";

// import ProductLists from "containers/Store/Product/Lists";

// import CategoryLists from "pages/Category/Lists";
import ProductLists from "pages/Product/Lists";
import ApprovalProductLists from "pages/Product/Lists/approval";
import ProductEditor from "../../pages/Product/Editor";
import { URI } from "common/path";
import ProductTranslation from "pages/Product/Translation";
import { ProductParamProvider } from "contexts/ProductParamContext";
import { ApprovalProvider } from "contexts/ApprovalContextType";
import RecommendProductList from "pages/Product/Lists/recommend";
import ProductQuantityManagementListPage from "pages/Product/Lists/ProductQuantityManagementListPage";
import ProductQuantityEditorPage from "pages/Product/Editor/ProductQuantityEditorPage";

export default () => (
	<Routes>
		<Route path="/editor" element={<ProductEditor />}>
			<Route path=":productId" element={<ProductLists />}></Route>
		</Route>
		<Route
			path="/lists"
			element={
				<ProductParamProvider value={{ statusList: "ON_SALE,SALE_ENDED,SALE_STOPPED,PENDING", isLatest: true }} key="on-sale">
					<ProductLists disableStatusFilter={true} key="lists" />
				</ProductParamProvider>
			}
		></Route>
		<Route
			path="/approval"
			element={
				<ProductParamProvider value={{ statusList: "PENDING", isLatest: true, isDisplayed: false }} key="pending">
					<ProductLists disableStatusFilter={true} key="approval" />
				</ProductParamProvider>
			}
		></Route>
		<Route
			path="/all-version"
			element={
				<ProductParamProvider value={{ statusList: undefined, isLatest: undefined, isDisplayed: undefined }} key="all-version">
					<ProductLists disableStatusFilter={false} key="all-versions" />
				</ProductParamProvider>
			}
		></Route>
		<Route path={URI.TRANSLATION_EDITOR}>
			<Route
				path=":productId"
				element={
					<ApprovalProvider>
						<ProductTranslation />
					</ApprovalProvider>
				}
			/>
		</Route>
		<Route path="/recommend" element={<RecommendProductList />}></Route>
		<Route
			path="/quantity/management"
			element={
				<ProductParamProvider value={{ status: "ON_SALE" }} key="quantity-management-list-provider">
					<ProductQuantityManagementListPage />
				</ProductParamProvider>
			}
		/>
		<Route
			path="/quantity/editor/:productId"
			element={
				<ProductParamProvider value={{ status: "ON_SALE" }} key="quantity-management-editor">
					<ProductQuantityEditorPage />
				</ProductParamProvider>
			}
		/>
	</Routes>
);
