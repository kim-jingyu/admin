import { useCallback, useEffect, useRef, useState } from 'react';
import { getInfluences } from 'apis/influencer';

const LIMIT = 20;

export const useInfiniteInfluencers = (query: string) => {
	const [items, setItems] = useState<Array<{ influencerId: string; name: string }>>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);

	// ✅ 상태를 ref로 미러링해서 "함수 deps"에서 제거
	const pageRef = useRef(1);
	const hasMoreRef = useRef(true);
	const loadingRef = useRef(false);
	const queryRef = useRef(query);
	const reqKeyRef = useRef(0);

	// state가 바뀔 때 ref 동기화
	useEffect(() => {
		pageRef.current = page;
	}, [page]);
	useEffect(() => {
		hasMoreRef.current = hasMore;
	}, [hasMore]);
	useEffect(() => {
		loadingRef.current = loading;
	}, [loading]);
	useEffect(() => {
		queryRef.current = query;
	}, [query]);

	const fetchPage = useCallback(async (targetPage: number, append: boolean) => {
		if (loadingRef.current) return;

		loadingRef.current = true;
		setLoading(true);

		const myKey = ++reqKeyRef.current;

		try {
			const res = await getInfluences({
				params: { limit: LIMIT, page: targetPage, name: queryRef.current } as any,
			});

			if (myKey !== reqKeyRef.current) return;

			const next = res.items ?? [];
			setItems((prev) => (append ? [...prev, ...next] : next));

			const more = next.length === LIMIT;
			setHasMore(more);
			hasMoreRef.current = more;

			const nextPage = targetPage + 1;
			setPage(nextPage);
			pageRef.current = nextPage;
		} finally {
			if (myKey === reqKeyRef.current) {
				loadingRef.current = false;
				setLoading(false);
			}
		}
	}, []);

	// ✅ query 변경 시: 초기화 + 1페이지 로드 (의존성은 query만)
	useEffect(() => {
		reqKeyRef.current++; // 이전 요청 무효화

		setItems([]);
		setPage(1);
		setHasMore(true);

		pageRef.current = 1;
		hasMoreRef.current = true;

		// 빈 검색어일 때는 요청 안 하고 싶으면 주석 해제
		// if (!query.trim()) return;

		fetchPage(1, false);
	}, [query, fetchPage]);

	// ✅ 스크롤 하단 로드
	const load = useCallback(() => {
		if (loadingRef.current || !hasMoreRef.current) return;
		return fetchPage(pageRef.current, true);
	}, [fetchPage]);

	return { items, load, hasMore, loading };
};
