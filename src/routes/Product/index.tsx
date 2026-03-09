import React from 'react';
import { Route, Routes } from 'react-router-dom';

// import ProductLists from "containers/Store/Product/Lists";
// import CategoryLists from "pages/Category/Lists";
import ProductLists from 'pages/Product/Lists';
import ProductEditor from '../../pages/Product/Editor';
import { URI } from 'common/path';
import ProductTranslation from 'pages/Product/Translation';
import { ProductParamProvider } from 'contexts/ProductParamContext';
import { ApprovalProvider } from 'contexts/ApprovalContextType';
import RecommendProductList from 'pages/Product/Lists/recommend';
import ProductQuantityManagementListPage from 'pages/Product/Lists/ProductQuantityManagementListPage';
import ProductQuantityEditorPage from 'pages/Product/Editor/ProductQuantityEditorPage';
import PreSaleProductListPage from '../../pages/Product/Lists/PreSaleProductListPage';
import PreSaleProductEditorPage from '../../pages/Product/Editor/PreSaleProductEditorPage';
import PreSaleProductApprovalListPage from '../../pages/Product/Lists/PreSaleProductApprovalListPage';
import PreSaleProductTranslationPage from '../../pages/Product/Translation/PreSaleProductTranslationPage';
import PromotionalProductLists from 'pages/Product/Lists/promotional';

export default () => (
	<ProductParamProvider value={{ isLatest: true }}>
		<Routes>
			<Route
				path="/editor"
				element={<ProductEditor />}
			>
				<Route
					path=":productId"
					element={<ProductLists />}
				/>
			</Route>

			{/* ✅ 개별 Route에서 Provider 제거 */}
			<Route
				path="/lists"
				element={
					<ProductLists
						disableStatusFilter={true}
						key="lists"
					/>
				}
			/>

			<Route
				path="/pre-sale-product/editor"
				element={<PreSaleProductEditorPage />}
			>
				<Route
					path=":preSaleProductId"
					element={<PreSaleProductEditorPage />}
				/>
			</Route>

			<Route
				path="/pre-sale-product/list"
				element={<PreSaleProductListPage />}
			/>

			<Route
				path="/pre-sale-product/approval"
				element={<PreSaleProductApprovalListPage />}
			/>
			<Route
				path="/pre-sale-product/approval/:preSaleProductId"
				element={<PreSaleProductTranslationPage />}
			/>

			<Route
				path="/approval"
				element={
					<ProductLists
						disableStatusFilter={true}
						key="approval"
						defaultFilter={{ statusList: 'PENDING', isDisplayed: false }}
					/>
				}
			/>

			<Route
				path="/all-version"
				element={
					<ProductLists
						disableStatusFilter={false}
						key="all-versions"
					/>
				}
			/>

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

			<Route
				path="/recommend"
				element={<RecommendProductList />}
			/>

			<Route
				path="/promotion"
				element={<PromotionalProductLists />}
			/>
			<Route
				path="/quantity/management"
				element={<ProductQuantityManagementListPage statusFilter={'ON_SALE'} />}
			/>

			<Route
				path="/quantity/editor/:productId"
				element={<ProductQuantityEditorPage />}
			/>
		</Routes>
	</ProductParamProvider>
);
