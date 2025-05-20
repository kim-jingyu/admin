import React from "react";
import { Route, Routes } from "react-router-dom";

import { URI } from "common/path";
import InfluencerEditor from "pages/Influencer/influencerEditor";
import InfluencerList from "pages/Influencer/influencerList";

export default () => (
	<Routes>
		<Route path="/editor" element={<InfluencerEditor />}>
			<Route path=":influencerId" element={<InfluencerEditor />}></Route>
		</Route>
		<Route path={URI.LIST} element={<InfluencerList />}></Route>
	</Routes>
);
