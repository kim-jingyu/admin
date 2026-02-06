import { jwtDecode } from "jwt-decode";
import _ from "lodash";
import authClient, { logoutApi } from "./auth";
import { ProductStatusEnum } from "common/enums";
import axios from "axios";
import { LOGIN_PATH } from "common/constant";
import { ADMIN_SERVER_DOMAIN } from "common/config";

export const logoutAndMoveToLoginPage = () => {
	const originPath = window.location.pathname;
	localStorage.setItem("logoutFrom", originPath);
	logoutApi().then(() => {
		window.location.replace(LOGIN_PATH);
	});
};

const handle401Error = async (error) => {
	logoutAndMoveToLoginPage();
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
			
			const ret = await axios.post(refreshUrl, body, {
				withCredentials: true,
			});
			
			if (ret.status === 204 || ret.data?.data?.access_token) {
				return { isReplaced: true };
			}
			return null;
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
