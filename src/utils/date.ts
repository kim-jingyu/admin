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
