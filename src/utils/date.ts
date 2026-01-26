import { isSameDay, subDays } from 'date-fns';

export const formatYearMonth = (date: Date | undefined) => {
	if (!date) return '';
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, '0');
	return `${year}-${month}`;
};

export const isYesterday = (targetDate: Date) => {
	const today = new Date();
	const yesterday = subDays(today, 1);
	return isSameDay(targetDate, yesterday);
};

export const toDateInputValue = (date?: Date | null): string => {
	if (!date) return '';
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

export const stripTime = (value: string | Date): string => {
	const date = value instanceof Date ? value : new Date(value);
	if (Number.isNaN(date.getTime())) return '';
	const pad = (n: number) => String(n).padStart(2, '0');
	return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
};

/**
 * 다양한 형식의 날짜 문자열을 YYYY-MM-DD 형식으로 정규화
 * @param dateStr - 다양한 형식의 날짜 문자열 (예: "2026.1.17", "2026-01-17", "2026/1/17")
 * @returns YYYY-MM-DD 형식의 날짜 문자열 또는 null (파싱 실패 시)
 */
export function normalizeDateString(dateStr: string | null | undefined): string | null {
	if (!dateStr) return null;

	// 이미 YYYY-MM-DD 형식인 경우
	if (/^\d{4}-\d{2}-\d{2}$/.test(dateStr.trim())) {
		return dateStr.trim();
	}

	// 다양한 구분자로 날짜 파싱 시도 (., -, /)
	const patterns = [
		/^(\d{4})[.-\/](\d{1,2})[.-\/](\d{1,2})/, // YYYY.M.D, YYYY-M-D, YYYY/M/D
		/^(\d{4})(\d{2})(\d{2})$/, // YYYYMMDD
	];

	for (const pattern of patterns) {
		const match = dateStr.trim().match(pattern);
		if (match) {
			const year = match[1];
			const month = match[2].padStart(2, '0');
			const day = match[3] ? match[3].padStart(2, '0') : '01';
			return `${year}-${month}-${day}`;
		}
	}

	// 파싱 실패 시 null 반환
	return null;
}