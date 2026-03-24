import React from 'react';

import './App.scss';
import AppRoutes from 'routes/AppRoutes';

const App: React.FC = () => {
	return (
		<div className="">
			{/* <PublicTopNav></PublicTopNav> */}
			<AppRoutes />
		</div>
	);
};

export default App;
