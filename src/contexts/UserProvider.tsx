import React, { createContext, useContext, useEffect, useState } from "react";
import authClient from "apis/auth";
import { getAccessToken, clearAuthData } from "utils/authUtils";
import { tryRefreshAccessToken } from "apis/admin";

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

	useEffect(() => {
		const fetchUser = async () => {
			try {
				const response = await authClient.get("/profile/me");
				console.log(response);
				setAdmin(response.data.data);
				setIsLoggedIn(true);
			} catch (error: any) {
				console.error("[UserProvider] 사용자 정보 가져오기 실패:", error);
				// 401 에러이고 refresh token이 있으면 갱신 시도
				if (error.response?.status === 401) {
					const newToken = await tryRefreshAccessToken();
					if (newToken) {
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

		const checkAuthAndFetchUser = async () => {
			// 공통 함수로 token 확인
			let token = getAccessToken();
			console.log("[UserProvider] Access token:", token ? "있음" : "없음");
			
			// 둘 다 없으면 refresh token으로 갱신 시도
			if (!token) {
				console.log("[UserProvider] Access token이 없어서 refresh token으로 갱신 시도");
				token = await tryRefreshAccessToken();
				
				if (token) {
					console.log("[UserProvider] 토큰 갱신 성공, 사용자 정보 가져오기");
					await fetchUser();
					return;
				}
				
				// Refresh token도 없거나 갱신 실패
				console.log("[UserProvider] 인증 정보가 없어서 로그아웃 상태로 설정");
				setAdmin(null);
				setIsLoggedIn(false);
			} else {
				// Token이 있으면 사용자 정보 가져오기
				console.log("[UserProvider] Token이 있음, 사용자 정보 가져오기");
				await fetchUser();
			}
		};

		checkAuthAndFetchUser();
	}, []);

	const logout = () => {
		clearAuthData();
		setAdmin(null);
		setIsLoggedIn(false);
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
