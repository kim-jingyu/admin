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

export default () => (
	<Routes>
		<Route path="/editor" element={<ProductEditor />}>
			<Route path=":productId" element={<ProductLists />}></Route>
		</Route>
		<Route path="/lists" element={ 
			<ProductParamProvider value={{ statusList: "ON_SALE", isLatest: true, isDisplayed: true}}>
          		<ProductLists   disableStatusFilter={true}/>
        </ProductParamProvider>}></Route>
		<Route path="/approval" element={ 
			<ProductParamProvider value={{ statusList: "PENDING", isLatest: true, isDisplayed: false}}>
          		<ProductLists   disableStatusFilter={true}/>
        </ProductParamProvider>}></Route>
		<Route path="/all-version" element={ 
			<ProductParamProvider value={{ statusList: undefined, isLatest:  undefined, isDisplayed:  undefined}}>
          		<ProductLists  disableStatusFilter={false}/>
        </ProductParamProvider>}></Route>

		<Route path={URI.TRANSLATION_EDITOR}>
			<Route path=":productId" element={<ProductTranslation />}></Route>
		</Route>
	</Routes>
);
