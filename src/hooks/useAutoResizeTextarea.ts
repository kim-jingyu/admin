import { useEffect, useRef, RefObject } from 'react';

/**
 * textarea의 내용 길이에 따라 높이를 자동으로 조절하는 커스텀 훅
 * @param value - textarea의 value (변경될 때마다 높이 재조절)
 * @returns textarea에 연결할 ref
 */
export const useAutoResizeTextarea = (value: string | null | undefined): RefObject<HTMLTextAreaElement> => {
	const ref = useRef<HTMLTextAreaElement>(null);

	useEffect(() => {
		const el = ref.current;
		if (el) {
			el.style.height = 'auto';
			el.style.height = `${el.scrollHeight}px`;
		}
	}, [value]);

	return ref;
};
