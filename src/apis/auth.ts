import axios from "axios";
// import { SERVER_DOMAIN } from "config";
import { ADMIN_SERVER_DOMAIN, isLocalEnvironment } from "common/config";
import { getAccessToken, clearAuthData } from "utils/authUtils";
import { tryRefreshAccessToken, tryRefreshAccessTokenWithCookie } from "./admin";

const authClient = axios.create({
	baseURL: ADMIN_SERVER_DOMAIN,
	timeout: 10000,
	withCredentials: true,
});

authClient.interceptors.request.use(
	async (config) => {
		// refresh token 요청은 제외
		if (config.url?.includes("/auth/refresh")) {
			return config;
		}
		
		// 프로덕션 기본: 서버가 쿠키에서 토큰을 읽으므로 Authorization 헤더 불필요
		// 로컬 환경 예외: 개발 편의성을 위해 localStorage/쿠키에서 토큰 확인
		const isLocal = isLocalEnvironment();
		
		if (isLocal) {
			// 로컬 환경: localStorage 또는 쿠키에서 token 확인
			let token = getAccessToken();
			
			// 둘 다 없으면 refresh token으로 갱신 시도
			if (!token) {
				token = await tryRefreshAccessToken();
			}
			
			if (token) {
				// Bearer 접두사가 없으면 추가
				if (!token.startsWith("Bearer ")) {
					token = `Bearer ${token}`;
				}
				config.headers["Authorization"] = token;
			}
		}
		// 프로덕션: 쿠키가 브라우저에 의해 자동 전송되고, 서버가 쿠키에서 토큰을 읽음
		
		return config;
	},
	(error) => {
		return Promise.reject(error);
	}
);

authClient.interceptors.response.use(
	(response) => response,
	async (error) => {
		if (error.response?.status === 401) {
			// Token refresh or logout
			await handleUnauthorized();
		}
		return Promise.reject(error);
	}
);

const handleUnauthorized = async () => {
	// 프로덕션 기본: 쿠키의 refresh token 사용
	// 로컬 환경 예외: localStorage의 refresh token 사용
	const isLocal = isLocalEnvironment();
	
	if (isLocal) {
		// 로컬 환경: localStorage의 refresh token 사용
		const newToken = await tryRefreshAccessToken();
		if (newToken) {
			return; // 갱신 성공
		}
		// localStorage에 refresh token이 없으면 로그아웃
		console.warn("[handleUnauthorized] 토큰 갱신 실패");
		logout();
		return;
	}
	
	// 프로덕션: 쿠키의 refresh token 사용
	const refreshed = await tryRefreshAccessTokenWithCookie();
	if (refreshed) {
		return; // 갱신 성공
	}
	
	// 쿠키의 refresh token도 유효하지 않으면 로그아웃
	console.warn("[handleUnauthorized] 토큰 갱신 실패");
	logout();
};

const logout = () => {
	clearAuthData();
	window.location.href = "/account/login";
};

export default authClient;
