import axios from "axios";
import { LOGIN_PATH } from "common/constant";
import { ADMIN_SERVER_DOMAIN } from "common/config";

const authClient = axios.create({
	baseURL: ADMIN_SERVER_DOMAIN,
	timeout: 10000,
	withCredentials: true,
});

// 요청 시 localStorage의 access_token을 Authorization 헤더에 추가
authClient.interceptors.request.use(
	(config) => {
		const accessToken = typeof window !== "undefined" ? localStorage.getItem("access_token") : null;
		if (accessToken) {
			config.headers.Authorization = `Bearer ${accessToken}`;
		}
		return config;
	},
	(error) => Promise.reject(error),
);

// 401 시 로그인 페이지로. 이미 로그인 페이지면 리다이렉트 스킵 (profile/me 반복 요청 방지)
authClient.interceptors.response.use(
	(response) => response,
	async (error) => {
		if (error.response?.status === 401 && !window.location.pathname.startsWith(LOGIN_PATH) && window.location.pathname !== "/login") {
			logoutApi().then(() => {
				window.location.href = LOGIN_PATH;
			});
		}
		return Promise.reject(error);
	},
);

/** 서버 로그아웃 API 호출 (쿠키 삭제). httpOnly 쿠키는 서버에서만 삭제 가능 */
export const logoutApi = async (): Promise<void> => {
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
