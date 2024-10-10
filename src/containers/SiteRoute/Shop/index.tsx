
import React from "react";
import { Routes, Route } from "react-router-dom";

import ShopLists from "containers/Store/Shop/Lists";

export default () => (
    <Routes>
        {/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
        <Route path="/lists" element={<ShopLists />}>
        </Route>
    </Routes>
)

