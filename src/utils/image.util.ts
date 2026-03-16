import { CDN_URL } from '../common/config';

export function getImageUrl(path: string) {
	if (!path) return null;
	return `${CDN_URL}${path}`;
}
