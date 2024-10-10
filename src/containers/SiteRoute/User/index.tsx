
import React from "react";
import { Routes, Route } from "react-router-dom";

import UserLists from "pages/User/Lists";

export default () => (
    <Routes>
        {/* <Route path="/editor" element={<ProductEditor />}>
            <Route path=":productId" element={<ProductLists />}></Route>
        </Route> */}
        <Route path="/lists" element={<UserLists />}>
        </Route>
    </Routes>
)

