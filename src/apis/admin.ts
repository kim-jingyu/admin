import { jwtDecode } from "jwt-decode";
import _ from "lodash";
import authClient from "./auth";
import { ProductStatusEnum } from "common/enums";
import axios from "axios";
import { ADMIN_SERVER_DOMAIN, isLocalEnvironment } from "common/config";
import { getAccessToken, getRefreshToken, clearAuthData } from "utils/authUtils";

export const logoutAndMoveToLoginPage = () => {
	const originPath = window.location.pathname;
	localStorage.setItem("logoutFrom", originPath);
	clearAuthData();
	window.location.replace("/account/login");
};

const handle401Error = async (error) => {
	console.log("401 error", error);
	error.config._retryCount = error.config._retryCount || 0;
	const newToken = await tryRefreshAccessToken();
	if (newToken) {
		if (error.config._retryCount < 5) {
			error.config._retryCount += 1;
			return authClient(error.config);
		}
		// toast.error("토큰 갱신 시도 횟수 초과");
	}
	// toast.error("토큰 갱신에 실패했습니다.")
	// alert("인증정보가 유효하지 않습니다. 다시 로그인해주세요.");
	logoutAndMoveToLoginPage();
	// toast("로그아웃되었습니다.")
	return Promise.reject(error);
};

const handle403Error = async (error) => {
	logoutAndMoveToLoginPage();
	return Promise.reject(error);
};

export const responseErrorInterceptor = async (error) => {
	if (error.response.status === 401) {
		return handle401Error(error);
	} else if (error.response.status === 403) {
		return handle403Error(error);
	}
	return Promise.reject(error);
};

export const tokenRefreshInterceptor = async (config) => {
	// 프로덕션 기본: 서버가 쿠키에서 토큰을 읽으므로 Authorization 헤더 불필요
	// 로컬 환경 예외: 개발 편의성을 위해 localStorage/쿠키에서 토큰 확인
	const isLocal = isLocalEnvironment();
	
	if (!isLocal) {
		// 프로덕션: 쿠키가 브라우저에 의해 자동 전송되고, 서버가 쿠키에서 토큰을 읽음
		return config;
	}
	
	// 로컬 환경: localStorage/쿠키에서 토큰 확인 및 갱신
	try {
		if (config.url.includes("/auth/refresh")) {
			return config;
		}
		
		let token = getAccessToken();
		const refreshToken = getRefreshToken();
		
		// Access token이 없거나 만료되었을 때 refresh token으로 자동 갱신
		if (!token && refreshToken) {
			const newToken = await tryRefreshAccessToken();
			if (newToken) {
				config.headers["Authorization"] = `Bearer ${newToken}`;
			}
			return config;
		}
		
		// Access token이 있는 경우 만료 체크
		if (token) {
			try {
				const decodedToken = jwtDecode(token);
				const { iat, exp } = decodedToken;
				const now = new Date();
				const expTime = new Date(exp * 1000);
				
				// Access token이 만료되었고 refresh token이 있으면 갱신 시도
				if (now >= expTime && refreshToken) {
					const newToken = await tryRefreshAccessToken();
					if (newToken) {
						config.headers["Authorization"] = `Bearer ${newToken}`;
					}
				} else if (now < expTime) {
					// Access token이 유효하면 그대로 사용
					config.headers["Authorization"] = `Bearer ${token}`;
				}
			} catch (e) {
				// decode 실패 시 refresh token으로 갱신 시도
				if (refreshToken) {
					const newToken = await tryRefreshAccessToken();
					if (newToken) {
						config.headers["Authorization"] = `Bearer ${newToken}`;
					}
				}
			}
		}
	} catch (e) {
		console.error("[tokenRefreshInterceptor] error", e);
	}

	return config;
};

/**
 * 쿠키의 refresh token을 사용하여 access token을 갱신합니다.
 * 프로덕션 환경에서 사용 (쿠키가 httpOnly이므로 JavaScript에서 읽을 수 없음)
 * @returns 갱신 성공 시 true, 실패 시 false
 */
export const tryRefreshAccessTokenWithCookie = async (): Promise<boolean> => {
	try {
		let serverDomain = ADMIN_SERVER_DOMAIN || "";
		serverDomain = serverDomain.replace(/\/admin\/?$/, "");
		const refreshUrl = `${serverDomain}/auth/refresh/admin`;
		
		const response = await axios.post(refreshUrl, {}, {
			withCredentials: true, // 쿠키 자동 전송
		});
		
		// 204 No Content 또는 200 OK 응답이면 성공
		if (response.status === 204 || response.status === 200) {
			// 서버가 쿠키에 새로운 토큰을 설정했으므로 성공
			return true;
		}
		
		return false;
	} catch (refreshError: any) {
		// 쿠키의 refresh token도 유효하지 않으면 false 반환
		if (refreshError.response?.status === 401) {
			console.warn("[tryRefreshAccessTokenWithCookie] 쿠키의 refresh token이 유효하지 않습니다.");
			return false;
		}
		console.error("[tryRefreshAccessTokenWithCookie] 토큰 갱신 실패:", refreshError);
		return false;
	}
};

/**
 * Refresh token을 사용하여 access token을 자동 갱신합니다.
 * 로컬 환경에서 사용 (localStorage의 refresh token 사용)
 * @returns 갱신 성공 시 새로운 access token, 실패 시 null
 */
export const tryRefreshAccessToken = async (): Promise<string | null> => {
	const refreshToken = getRefreshToken();
	
	if (!refreshToken) {
		return null;
	}
	
	try {
		const refreshRet = await AdminClient.tryRequestRefreshToken(refreshToken);
		
		if (refreshRet?.token || refreshRet?.isReplaced) {
			// 갱신 성공 후 새로운 token 확인 (서버가 Cookie에 설정함)
			let newToken = getAccessToken();
			if (!newToken && refreshRet.token) {
				newToken = refreshRet.token;
			}
			return newToken || null;
		}
		
		return null;
	} catch (e) {
		console.error("[tryRefreshAccessToken] Token refresh failed:", e);
		return null;
	}
};

export namespace AdminClient {
	export const tryRequestRefreshToken = async (refreshToken) => {
		if (_.isNil(refreshToken)) {
			console.warn("[tryRequestRefreshToken] Refresh 토큰이 없습니다.");
			return null;
		}
		
		try {
			const decodedRefreshToken = jwtDecode(refreshToken);
			const { iat, exp } = decodedRefreshToken;
			const now = new Date();
			const expTime = new Date(exp * 1000); // 만료 시간은 밀리초임
			
			// Refresh token 만료 체크
			if (now >= expTime) {
				return null;
			}

			const body = {
				refresh_token: refreshToken,
			};
			
			// baseURL의 /admin prefix를 제거하고 절대 경로로 요청
			let serverDomain = ADMIN_SERVER_DOMAIN || "";
			serverDomain = serverDomain.replace(/\/admin\/?$/, "");
			const refreshUrl = `${serverDomain}/auth/refresh/admin`;
			
			// 현재 access token을 헤더에 포함
			const accessToken = getAccessToken();
			
			const headers: Record<string, string> = {};
			if (accessToken) {
				headers.Authorization = accessToken.startsWith("Bearer ") ? accessToken : `Bearer ${accessToken}`;
			}
			
			const ret = await axios.post(refreshUrl, body, {
				withCredentials: true,
				headers,
			});
			
			if (ret.status === 204) {
				return { isReplaced: true };
			}
			
			const { access_token, refresh_token } = ret.data.data;
			localStorage.setItem("access_token", access_token);
			localStorage.setItem("refresh_token", refresh_token);
			// toast.info("토큰 갱신 성공");
			return { token: access_token, refreshToken: refresh_token };
		} catch (e) {
			console.error("[tryRequestRefreshToken] 토큰 갱신 실패:", e);
			return null;
		}
	};

	export const getSellerInfos = async (params = { page: 1, limit: 1000 }) => {
		try {
			const ret = await authClient.get(`/sellers`, { params });
			const sellerInfos = ret.data.data.items;
			return sellerInfos;
		} catch (e) {
			console.log("[Admin Apis] sellerInfos Error", e);
		}
	};

	export const getCategoryInfos = async (params = { page: 1, limit: 1000 }) => {
		try {
			const ret = await authClient.get(`/categories`, { params });
			const infos = ret.data.data.items;
			return infos;
		} catch (e) {
			console.log("[Admin Apis] sellerInfos Error", e);
		}
	};

	export const downloadXlsx = async (url, params, fileName = "download.xlsx") => {
		const ret = await authClient.get(url, { params, responseType: "blob" });
		const blob = new Blob([ret.data], { type: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet" });
		const downloadUrl = window.URL.createObjectURL(blob);
		const link = document.createElement("a");
		link.href = downloadUrl;
		link.download = fileName; // 다운로드할 파일 이름 설정
		document.body.appendChild(link);
		link.click();
		link.remove();
		window.URL.revokeObjectURL(downloadUrl);
	};

	export const updateIsDisplayed = async (body: { isDisplayed: boolean }, productId: string | number) => {
		try {
			const ret = await authClient.patch(`/products/${productId}/display`, body);
			const infos = ret.data.data.items;
			return infos;
		} catch (error) {
			console.error("활성화 상태 변경 실패:", error);
		}
	};

	export const updateIsSoldOut = async (body: { isSoldOut: boolean }, productId: string | number) => {
		try {
			const ret = await authClient.patch(`/products/${productId}/sold-out`, body);
			const infos = ret.data.data.items;
			return infos;
		} catch (error) {
			console.error("품절 상태 변경 실패:", error);
		}
	};

	export const updateStatus = async (body: { status: ProductStatusEnum }, productId: string | number) => {
		try {
			const ret = await authClient.patch(`/products/${productId}/status`, body);
			const infos = ret.data.data.items;
			return infos;
		} catch (error) {
			console.error("품절 상태 변경 실패:", error);
		}
	};
}
