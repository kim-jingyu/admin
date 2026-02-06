import React, { createContext, useContext, useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import authClient, { logoutApi } from "apis/auth";
import { tryRefreshAccessTokenWithCookie } from "apis/admin";
import { LOGIN_PATH } from "common/constant";

interface Admin {
	adminId: string;
	name: string;
	note: string;
	team: string;
	passwordResetRequired: boolean;
}

interface AdminContextType {
	admin: Admin | null | string;
	isLoggedIn: boolean;
	logout: () => void;
}

const UserContext = createContext<AdminContextType | undefined>(undefined);

export const UserProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
	const [admin, setAdmin] = useState<Admin | "loading" | null>("loading");
	const [isLoggedIn, setIsLoggedIn] = useState<boolean>(false);
	const { pathname } = useLocation();

	useEffect(() => {
		// 로그인 페이지에서는 profile/me 호출 안 함 (401 반복 요청 방지)
		if (pathname === LOGIN_PATH || pathname === "/login") {
			setAdmin(null);
			setIsLoggedIn(false);
			return;
		}

		const fetchUser = async () => {
			try {
				const response = await authClient.get("/profile/me");
				console.log(response);
				setAdmin(response.data.data);
				setIsLoggedIn(true);
			} catch (error: any) {
				console.error("[UserProvider] 사용자 정보 가져오기 실패:", error);
				// 401이면 쿠키 refresh 시도 후 재시도
				if (error.response?.status === 401) {
					const refreshed = await tryRefreshAccessTokenWithCookie();
					if (refreshed) {
						try {
							const retryResponse = await authClient.get("/profile/me");
							setAdmin(retryResponse.data.data);
							setIsLoggedIn(true);
							return;
						} catch (retryError) {
							console.error("[UserProvider] 재시도 실패:", retryError);
						}
					}
				}
				// 갱신 실패하거나 refresh token이 없으면 로그아웃 상태로 설정
				setAdmin(null);
				setIsLoggedIn(false);
			}
		};

		// 항상 fetch 시도. 쿠키는 withCredentials로 자동 전송 → 서버가 200/401 반환 (httpOnly 배포 환경에서도 동작)
		fetchUser();
	}, []);

	const logout = () => {
		logoutApi().finally(() => {
			setAdmin(null);
			setIsLoggedIn(false);
		});
	};

	return <UserContext.Provider value={{ admin, isLoggedIn, logout }}>{admin === "loading" ? <div>Loading...</div> : children}</UserContext.Provider>;
};

export const useAdmin = () => {
	const context = useContext(UserContext);
	if (!context) {
		throw new Error("useUser must be used within a UserProvider");
	}
	return context;
};
