// src/config.js
export const SERVER_DOMAIN = process.env.REACT_APP_SERVER_DOMAIN;
export const ADMIN_SERVER_DOMAIN = process.env.REACT_APP_ADMIN_SERVER_DOMAIN;
export const STORE_DOMAIN = process.env.REACT_APP_STORE_DOMAIN ?? 'https://39fashion.jp';
export const SIZE_ATTRIBUTE_ID = Number(process.env.REACT_APP_SIZE_ATTRIBUTE_ID);
export const COLOR_ATTRIBUTE_ID = Number(process.env.REACT_APP_COLOR_ATTRIBUTE_ID);
export const CDN_URL = process.env.REACT_APP_CDN_URL;

/**
 * 로컬 환경인지 확인합니다.
 * localhost 또는 127.0.0.1인 경우만 로컬 환경으로 판단합니다.
 * QA (qa.admin.39fashion.jp)와 PROD (admin.39fashion.jp)는 프로덕션 환경으로 처리됩니다.
 */
export const isLocalEnvironment = (): boolean => {
	if (typeof window === 'undefined') {
		return false;
	}
	const hostname = window.location.hostname;
	return hostname === 'localhost' || hostname === '127.0.0.1';
};

// console.log('!!!!!', SERVER_DOMAIN, ADMIN_SERVER_DOMAIN, STORE_DOMAIN)
