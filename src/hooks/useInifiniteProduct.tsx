import { useCallback, useEffect, useRef, useState } from 'react';
import { getPreSaleProductList } from 'apis/pre-sale-product';
import { PreSaleProductApprovalStatus } from 'common/enums';

const LIMIT = 20;

function useDebouncedValue<T>(value: T, delay = 250) {
	const [debounced, setDebounced] = useState(value);
	useEffect(() => {
		const t = setTimeout(() => setDebounced(value), delay);
		return () => clearTimeout(t);
	}, [value, delay]);
	return debounced;
}

export const useInfiniteProducts = (searchText: string) => {
	const [items, setItems] = useState<any[]>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);

	const requestKeyRef = useRef(0);

	// ✅ state loading이 아니라 ref로 "요청중" 상태를 가드
	const loadingRef = useRef(false);

	const debouncedSearchText = useDebouncedValue(searchText, 250);

	const fetchPage = useCallback(
		async (targetPage: number, append: boolean) => {
			if (loadingRef.current) return;

			loadingRef.current = true;
			setLoading(true);

			const myKey = ++requestKeyRef.current;

			try {
				const res = await getPreSaleProductList({
					searchText: debouncedSearchText,
					limit: LIMIT,
					page: targetPage,
					approvalStatus: PreSaleProductApprovalStatus.APPROVED,
				});

				if (myKey !== requestKeyRef.current) return;

				const nextItems = res.items ?? [];
				setItems((prev) => (append ? [...prev, ...nextItems] : nextItems));
				setHasMore(nextItems.length === LIMIT);
				setPage(targetPage + 1);
			} finally {
				if (myKey === requestKeyRef.current) {
					loadingRef.current = false;
					setLoading(false);
				}
			}
		},
		[debouncedSearchText],
	);

	// ✅ 검색어 바뀌면: 초기화 + 1페이지 자동 호출
	useEffect(() => {
		// 이전 요청 무효화
		requestKeyRef.current++;

		// 상태 초기화
		setItems([]);
		setPage(1);
		setHasMore(true);

		loadingRef.current = false;
		setLoading(false);

		fetchPage(1, false);
	}, [debouncedSearchText, fetchPage]);

	// ✅ 다음 페이지 로드
	const load = useCallback(async () => {
		if (loadingRef.current || !hasMore) return;
		await fetchPage(page, true);
	}, [fetchPage, page, hasMore]);

	return { items, load, hasMore, loading };
};
