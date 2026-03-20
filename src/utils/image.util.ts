import { CDN_URL } from '../common/config';

export function getImageUrl(path: string) {
	if (!path) return null;
	if (!CDN_URL) return path; // env 주입이 아직 안 된 경우 "undefined/..." 형태를 방지
	return `${CDN_URL}${path}`;
}

export function getImagePath(imageUrl: string) {
	if (!imageUrl) return null;
	if (!CDN_URL) return imageUrl;
	return imageUrl.replace(CDN_URL, '');
}
