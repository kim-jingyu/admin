export const ellipsisString = (str: string, max: number = 10) => {
	if (!str) {
		return "";
	}
	if (max < 2) {
		return str;
	}
	return str.length > max ? str.slice(0, max) + "..." : str;
};
