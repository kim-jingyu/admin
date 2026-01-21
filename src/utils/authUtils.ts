import { Cookies } from "react-cookie";

const cookies = new Cookies();

/**
 * Cookie와 localStorage에서 access token을 가져옵니다.
 * 우선순위: Cookie (access_token_admin) > localStorage (access_token)
 */
export const getAccessToken = (): string | null => {
	// Cookie에서 token 확인 (access_token_admin) - 우선순위 1
	let token = cookies.get("access_token_admin");
	
	// Cookie에 없으면 localStorage 확인 - 우선순위 2
	if (!token) {
		token = localStorage.getItem("access_token");
	}
	
	return token;
};

/**
 * Cookie와 localStorage에서 refresh token을 가져옵니다.
 * 우선순위: Cookie (refresh_token_admin) > localStorage (refresh_token)
 */
export const getRefreshToken = (): string | null => {
	// Cookie에서 refresh token 확인 - 우선순위 1
	let refreshToken = cookies.get("refresh_token_admin");
	
	// Cookie에 없으면 localStorage 확인 - 우선순위 2
	if (!refreshToken) {
		refreshToken = localStorage.getItem("refresh_token");
	}
	
	return refreshToken;
};

/**
 * 모든 인증 관련 데이터를 제거합니다.
 * - Cookie: access_token_admin, refresh_token_admin, Authorization
 * - localStorage: access_token, refresh_token
 */
export const clearAuthData = (): void => {
	cookies.remove("access_token_admin", { path: "/" });
	cookies.remove("refresh_token_admin", { path: "/" });
	// Authorization 쿠키 제거 (사용하지 않지만 혹시 있을 수 있으므로)
	cookies.remove("Authorization", { path: "/" });
	localStorage.removeItem("access_token");
	localStorage.removeItem("refresh_token");
};
