import axios from "axios";
import { LOGIN_PATH } from "common/constant";
import { ADMIN_SERVER_DOMAIN, SERVER_DOMAIN } from "common/config";
import { createEnsureCsrfToken, setCsrfTokenFromResponse, tryCsrfRetry } from "utils/csrf";

const authClient = axios.create({
	baseURL: ADMIN_SERVER_DOMAIN,
	timeout: 10000,
	withCredentials: true,
});

const fetchAndStoreCsrfToken = async () => {
	const res = await axios.get(`${SERVER_DOMAIN}/auth/csrf-token`, { withCredentials: true });
	setCsrfTokenFromResponse(res.data?.csrfToken ?? res.data?.data?.csrfToken ?? null);
};
const ensureCsrfToken = createEnsureCsrfToken(fetchAndStoreCsrfToken);

// 요청 시 localStorage의 access_token, refresh_token, CSRF 토큰을 헤더에 추가
authClient.interceptors.request.use(
	async (config) => {
		if (typeof window !== "undefined") {
			const accessToken = localStorage.getItem("access_token");
			if (accessToken) config.headers.Authorization = `Bearer ${accessToken}`;
			const refreshToken = localStorage.getItem("refresh_token");
			if (refreshToken) config.headers["X-Refresh-Token"] = refreshToken;
			await ensureCsrfToken(config);
		}
		return config;
	},
	(error) => Promise.reject(error),
);

// 응답 헤더에 새 토큰이 오면 localStorage 반영 (가드에서 refresh 수행한 경우)
authClient.interceptors.response.use(
	(response) => {
		const newAccess = response.headers["x-new-access-token"];
		const newRefresh = response.headers["x-new-refresh-token"];
		if (typeof window !== "undefined" && newAccess) localStorage.setItem("access_token", newAccess);
		if (typeof window !== "undefined" && newRefresh) localStorage.setItem("refresh_token", newRefresh);
		return response;
	},
	async (error) => {
		const ret = await tryCsrfRetry(error, authClient, fetchAndStoreCsrfToken);
		if (ret != null) return ret;
		if (
			error.response?.status === 401 &&
			typeof window !== "undefined" &&
			!window.location.pathname.startsWith(LOGIN_PATH) &&
			window.location.pathname !== "/login"
		) {
			logoutApi().then(() => {
				window.location.href = LOGIN_PATH;
			});
		}
		return Promise.reject(error);
	},
);

/** 서버 로그아웃 API 호출 (쿠키 삭제). httpOnly 쿠키는 서버에서만 삭제 가능 */
export const logoutApi = async (): Promise<void> => {
	if (typeof window !== "undefined") {
		localStorage.removeItem("access_token");
		localStorage.removeItem("refresh_token");
	}
	try {
		await authClient.post("/auth/logout/admin");
	} catch {
		// 실패해도 진행
	}
};

const logout = () => {
	logoutApi().then(() => {
		window.location.href = LOGIN_PATH;
	});
};

export default authClient;
