
import React from "react";
import { Routes, Route } from "react-router-dom";

import SellerLists from "pages/Seller/Lists";
import SellerTranslation from "pages/Seller/Translation";
import { URI } from "constant/path";

export default () => (
    <Routes>
        {/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
        <Route path={URI.LIST} element={<SellerLists />}>
        </Route>
        {/* <Route path="/translation/editor" element={<SellerTranslation />}> */}
        <Route path={URI.TRANSLATION_EDITOR}>
            <Route path=":sellerId" element={<SellerTranslation />}></Route>
        </Route>

    </Routes>
)
