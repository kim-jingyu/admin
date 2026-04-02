import authClient, { logoutApi } from './axios/auth';
import { ProductStatusEnum } from 'common/enums';
import { LOGIN_PATH } from 'common/constant';

export const logoutAndMoveToLoginPage = () => {
	const originPath = window.location.pathname;
	localStorage.setItem('logoutFrom', originPath);
	logoutApi().then(() => {
		window.location.replace(LOGIN_PATH);
	});
};

export namespace AdminClient {
	export const getSellerInfos = async (params = { page: 1, limit: 1000 }) => {
		try {
			const ret = await authClient.get(`/sellers`, { params });
			const sellerInfos = ret.data.data.items;
			return sellerInfos;
		} catch (e) {
			console.log('[Admin Apis] sellerInfos Error', e);
		}
	};

	export const getCategoryInfos = async (params = { page: 1, limit: 1000 }) => {
		try {
			const ret = await authClient.get(`/categories`, { params });
			const infos = ret.data.data.items;
			return infos;
		} catch (e) {
			console.log('[Admin Apis] sellerInfos Error', e);
		}
	};

	export const downloadXlsx = async (url, params, fileName = 'download.xlsx') => {
		const ret = await authClient.get(url, { params, responseType: 'blob' });
		const blob = new Blob([ret.data], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' });
		const downloadUrl = window.URL.createObjectURL(blob);
		const link = document.createElement('a');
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
			console.error('활성화 상태 변경 실패:', error);
		}
	};

	export const updateIsSoldOut = async (body: { isSoldOut: boolean }, productId: string | number) => {
		try {
			const ret = await authClient.patch(`/products/${productId}/sold-out`, body);
			const infos = ret.data.data.items;
			return infos;
		} catch (error) {
			console.error('품절 상태 변경 실패:', error);
		}
	};

	export const updateStatus = async (body: { status: ProductStatusEnum }, productId: string | number) => {
		try {
			const ret = await authClient.patch(`/products/${productId}/status`, body);
			const infos = ret.data.data.items;
			return infos;
		} catch (error) {
			console.error('품절 상태 변경 실패:', error);
		}
	};
}
