import axios from "axios";
// import { SERVER_DOMAIN } from "config";
import { ADMIN_SERVER_DOMAIN } from "common/config";
import { getAccessToken, clearAuthData } from "utils/authUtils";
import { tryRefreshAccessToken } from "./admin";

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
		
		// 공통 함수로 token 확인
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
		} else {
			console.warn("[authClient] Access token이 없습니다. 요청이 실패할 수 있습니다.");
		}
		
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
	const newToken = await tryRefreshAccessToken();
	
	if (!newToken) {
		console.warn("[handleUnauthorized] 토큰 갱신 실패");
		logout();
		return;
	}
};

const logout = () => {
	clearAuthData();
	window.location.href = "/account/login";
};

export default authClient;
