import {isSameDay, subDays } from "date-fns";

export const formatYearMonth = (date: Date | undefined) => {
	if (!date) return "";
	const year = date.getFullYear();
	const month = String(date.getMonth() + 1).padStart(2, "0");
	return `${year}-${month}`;
};

export const isYesterday = (targetDate: Date) => {
    const today = new Date();
    const yesterday = subDays(today, 1);
    return isSameDay(targetDate, yesterday);
}
