/**
 * CSRF 토큰을 쿠키에서 추출
 */
export function getCsrfTokenFromCookie(): string | null {
	if (typeof document === "undefined") return null;
	const m = document.cookie.match(/csrf_token=([^;]+)/) ?? document.cookie.match(/__Host-csrf_token=([^;]+)/);
	return m ? decodeURIComponent(m[1]) : null;
}

export type CsrfAxiosConfig = { method?: string; headers?: Record<string, unknown> };

/**
 * POST/PUT/PATCH/DELETE 요청 시 CSRF 토큰이 없으면 fetchCsrfToken 호출 후 헤더에 추가
 */
export function createEnsureCsrfToken(fetchCsrfToken: () => Promise<void>) {
	return async (config: CsrfAxiosConfig): Promise<void> => {
		const method = (config.method ?? "get").toLowerCase();
		if (!["post", "put", "patch", "delete"].includes(method)) return;
		let token = getCsrfTokenFromCookie();
		if (!token) {
			await fetchCsrfToken();
			token = getCsrfTokenFromCookie();
		}
		if (token && config.headers) (config.headers as Record<string, string>)["X-CSRF-Token"] = token;
	};
}
