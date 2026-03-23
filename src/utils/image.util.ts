import { CDN_URL } from '../common/config';

export function getImageUrl(path: string) {
	if (!path) return null;
	return `${CDN_URL}${path}`;
}

export function getImagePath(imageUrl: string) {
	if (!imageUrl) return null;
	return imageUrl.replace(CDN_URL, '');
}
