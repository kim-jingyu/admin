import { useAdmin } from "contexts/UserProvider";
import React from "react";
import { Navigate } from "react-router-dom";

interface PrivateRouteProps {
	element?: React.ReactNode; // `element` 형태
	children?: React.ReactNode; // `children` 형태
}

const PrivateRoute: React.FC<PrivateRouteProps> = ({ element, children }) => {
	const { admin: admin } = useAdmin();

	// 로딩 중이면 대기 (refresh token 갱신 중일 수 있음)
	if (admin === "loading") {
		return <div>Loading...</div>;
	}

	if (!admin) {
		// 로그인 상태가 아니라면 로그인 페이지로 리다이렉트
		return <Navigate to="/login" replace />;
	}

	// `element` prop이 우선, 없으면 `children`을 사용
	return <>{element || children}</>;
};

export default PrivateRoute;
