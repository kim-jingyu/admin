import { useCallback, useEffect, useState } from 'react';
import { getInfluences } from 'apis/influencer';

export const useInfiniteInfluencers = (query: string) => {
	const [items, setItems] = useState<any[]>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);

	const load = useCallback(async () => {
		if (loading || !hasMore) return;

		setLoading(true);
		const res = await getInfluences({
			params: { limit: 2, page },
		});

		setItems((prev) => [...prev, ...(res.items ?? [])]);
		setHasMore((res.items ?? []).length === 20);
		setPage((p) => p + 1);
		setLoading(false);
	}, [page, query, hasMore, loading]);

	// 검색어 변경 시 초기화
	useEffect(() => {
		setItems([]);
		setPage(1);
		setHasMore(true);
	}, [query]);

	return { items, load, hasMore, loading };
};
