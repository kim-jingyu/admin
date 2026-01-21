import React, { createContext, useContext, useEffect, useState } from "react";
import authClient from "apis/auth";
import { getAccessToken, clearAuthData } from "utils/authUtils";
import { tryRefreshAccessToken, tryRefreshAccessTokenWithCookie } from "apis/admin";
import { isLocalEnvironment } from "common/config";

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
					// 프로덕션 기본: 쿠키의 refresh token 사용
					// 로컬 환경 예외: localStorage의 refresh token 사용
					const isLocal = isLocalEnvironment();
					
					if (isLocal) {
						// 로컬 환경: localStorage의 refresh token 사용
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
					} else {
						// 프로덕션: 쿠키의 refresh token 사용
						const refreshed = await tryRefreshAccessTokenWithCookie();
						if (refreshed) {
							// 서버가 쿠키에 새로운 토큰을 설정했으므로 재시도
							try {
								const retryResponse = await authClient.get("/profile/me");
								setAdmin(retryResponse.data.data);
								setIsLoggedIn(true);
								return;
							} catch (retryError) {
								console.error("[UserProvider] 재시도 실패:", retryError);
							}
						} else {
							// 쿠키의 refresh token도 유효하지 않으면 로그아웃
							console.warn("[UserProvider] 쿠키의 refresh token도 유효하지 않습니다.");
							setAdmin(null);
							setIsLoggedIn(false);
							return;
						}
					}
				}
				// 갱신 실패하거나 refresh token이 없으면 로그아웃 상태로 설정
				setAdmin(null);
				setIsLoggedIn(false);
			}
		};

		const checkAuthAndFetchUser = async () => {
			// 프로덕션 기본: 쿠키가 브라우저에 의해 자동 전송되고, 서버가 쿠키에서 토큰을 읽음
			// 로컬 환경 예외: 개발 편의성을 위해 localStorage/쿠키에서 토큰 확인
			const isLocal = isLocalEnvironment();
			
			if (!isLocal) {
				// 프로덕션: 바로 사용자 정보 요청 (서버가 쿠키에서 토큰 읽음)
				await fetchUser();
				return;
			}
			
			// 로컬 환경: localStorage 또는 쿠키에서 token 확인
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
