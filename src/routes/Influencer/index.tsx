import React from "react";
import { Route, Routes } from "react-router-dom";

import { URI } from "common/path";
import InfluencerEditor from "pages/Influencer/influencerEditor";
import InfluencerList from "pages/Influencer/influencerList";
import InfluencerProductList from "pages/Influencer/influencerProductList";
import InfluencerProductEditor from "pages/Influencer/influencerProductEditor";
import InfluencerSponsorshipProductList from "../../pages/Influencer/InfluencerSponsorshipProductList";

export default () => (
    <Routes>
        <Route path="/editor" element={<InfluencerEditor/>}>
            <Route path=":influencerId" element={<InfluencerEditor/>}></Route>
        </Route>
        <Route path={URI.LIST} element={<InfluencerList/>}></Route>
        <Route path="/product">
            <Route path={URI.LIST} element={<InfluencerProductList/>}></Route>
            <Route path="editor" element={<InfluencerProductEditor/>}>
                <Route path=":influencerProductId" element={<InfluencerProductEditor/>}></Route>
            </Route>
        </Route>
        <Route path="/sponsor">
            <Route path={URI.LIST} element={<InfluencerSponsorshipProductList/>}></Route>
        </Route>
    </Routes>
);
