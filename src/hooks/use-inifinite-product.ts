import { useCallback, useEffect, useState } from 'react';
import { getPreSaleProductList } from 'apis/pre-sale-product';

export const useInfiniteProducts = (query: string) => {
	const [items, setItems] = useState<any[]>([]);
	const [page, setPage] = useState(1);
	const [hasMore, setHasMore] = useState(true);
	const [loading, setLoading] = useState(false);

	const load = useCallback(async () => {
		if (loading || !hasMore) return;

		setLoading(true);
		const res = await getPreSaleProductList({
			query,
			limit: 20,
			page,
		});

		setItems((prev) => [...prev, ...(res.items ?? [])]);
		setHasMore((res.items ?? []).length === 20);
		setPage((p) => p + 1);
		setLoading(false);
	}, [page, query, hasMore, loading]);

	useEffect(() => {
		setItems([]);
		setPage(1);
		setHasMore(true);
	}, [query]);

	return { items, load, hasMore, loading };
};
