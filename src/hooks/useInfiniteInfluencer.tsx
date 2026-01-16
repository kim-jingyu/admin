import { useCallback, useEffect, useRef, useState } from 'react';
import { getInfluences } from 'apis/influencer';

const LIMIT = 20;

export const useInfiniteInfluencers = (query: string) => {
	const [items, setItems] = useState<Array<{ influencerId: string; name: string }>>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);

	const pageRef = useRef(1);
	const hasMoreRef = useRef(true);

	// ✅ 요청 버전(최신 요청만 반영)
	const reqKeyRef = useRef(0);
	// ✅ 현재 진행 중인 요청 수(loading 고정 방지)
	const inflightCountRef = useRef(0);

	const queryRef = useRef(query);
	useEffect(() => {
		queryRef.current = query;
	}, [query]);

	const setLoadingSafe = (v: boolean) => setLoading(v);

	const fetchPage = useCallback(async (targetPage: number, append: boolean) => {
		const myKey = ++reqKeyRef.current; // ✅ "이번 요청"을 최신으로 만든다
		inflightCountRef.current += 1;
		setLoadingSafe(true);

		try {
			const res = await getInfluences({
				params: { limit: LIMIT, page: targetPage, name: queryRef.current } as any,
			});

			// ✅ 최신 요청이 아니면 결과 반영 X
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
			// ✅ stale 요청이어도 inflight는 반드시 줄인다 (loading 고정 방지)
			inflightCountRef.current -= 1;

			// ✅ 마지막 요청이 끝났을 때만 loading false
			if (inflightCountRef.current <= 0) {
				inflightCountRef.current = 0;
				setLoadingSafe(false);
			}
		}
	}, []);

	// ✅ query 변경 시: 초기화 + 1페이지 로드
	useEffect(() => {
		// (선택) 공백이면 요청 안 보내고 싶으면 여기서 컷
		// if (!query.trim()) { ...return; }

		// ✅ 기존 데이터 초기화
		setItems([]);
		setPage(1);
		setHasMore(true);
		pageRef.current = 1;
		hasMoreRef.current = true;

		// ✅ 새로운 검색 시작(1페이지)
		fetchPage(1, false);
	}, [query, fetchPage]);

	// ✅ 스크롤 하단 로드
	const load = useCallback(() => {
		if (loading) return;
		if (!hasMoreRef.current) return;
		return fetchPage(pageRef.current, true);
	}, [fetchPage, loading]);

	return { items, load, hasMore, loading };
};
