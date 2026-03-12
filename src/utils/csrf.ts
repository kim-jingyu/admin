/** 서버가 CSRF 실패 시 응답에 넣는 errorCode (403일 때만 재시도하기 위한 구분용) */
export const CSRF_ERROR_CODE = "EBADCSRFTOKEN";

/** httpOnly 쿠키 사용 시 응답 body에서 받은 토큰 저장 (문서 권장 방식) */
let csrfTokenFromResponse: string | null = null;
/** 동시 요청 시 중복 fetch 방지를 위한 Promise 캐싱 */
let csrfTokenFetchPromise: Promise<void> | null = null;

export function setCsrfTokenFromResponse(token: string | null): void {
	csrfTokenFromResponse = token;
	csrfTokenFetchPromise = null; // 토큰 저장 완료 시 Promise 캐시 초기화
}

function getCsrfToken(): string | null {
	return csrfTokenFromResponse;
}

export type CsrfAxiosConfig = { method?: string; headers?: Record<string, unknown> };

/**
 * POST/PUT/PATCH/DELETE 요청 시 CSRF 토큰이 없으면 fetchCsrfToken 호출 후 헤더에 추가.
 * fetchCsrfToken 내부에서 setCsrfTokenFromResponse(res.data?.csrfToken) 호출 필요 (httpOnly 권장).
 * 동시 요청 시 하나의 fetch만 실행되도록 Promise 캐싱.
 */
export function createEnsureCsrfToken(fetchCsrfToken: () => Promise<void>) {
	return async (config: CsrfAxiosConfig): Promise<void> => {
		const method = (config.method ?? "get").toLowerCase();
		if (!["post", "put", "patch", "delete"].includes(method)) return;
		let token = getCsrfToken();
		if (!token) {
			// 동시 요청 시 기존 fetch Promise 재사용 (중복 fetch 방지)
			if (!csrfTokenFetchPromise) {
				csrfTokenFetchPromise = fetchCsrfToken().finally(() => {
					csrfTokenFetchPromise = null;
				});
			}
			await csrfTokenFetchPromise;
			token = getCsrfToken();
		}
		if (token && config.headers) (config.headers as Record<string, string>)["X-CSRF-Token"] = token;
	};
}

/**
 * 403 + errorCode === EBADCSRFTOKEN일 때만 새 CSRF 발급 후 요청 1회 재시도.
 * 재시도 시 반환된 Promise를 그대로 return 하면 되고, 아니면 null 반환.
 */
export async function tryCsrfRetry(
	error: { response?: { status?: number; data?: { errorCode?: string } }; config?: any },
	client: { request: (config: any) => Promise<any>; get: (url: string) => Promise<any> },
	fetchCsrfToken: () => Promise<unknown>,
): Promise<any | null> {
	if (!error.config || error.response?.status !== 403) return null;
	if ((error.response?.data as { errorCode?: string } | undefined)?.errorCode !== CSRF_ERROR_CODE) return null;
	if (error.config._csrfRetried) return null;
	error.config._csrfRetried = true;
	await fetchCsrfToken();
	return client.request(error.config);
}
