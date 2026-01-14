export const syncInfluencer = (res: any, setInfluences: React.Dispatch<React.SetStateAction<Array<{ influencerId: string; name: string }>>>) => {
	const influencer = res.influencer ?? (res.influencerId ? { influencerId: res.influencerId, name: res.influencerName ?? res.influencerId } : null);

	if (!influencer?.influencerId) return;

	setInfluences((prev) =>
		prev.some((p) => p.influencerId === influencer.influencerId)
			? prev
			: [{ influencerId: influencer.influencerId, name: influencer.name }, ...prev],
	);
};

export const syncProduct = (res: any, setProducts: React.Dispatch<React.SetStateAction<any[]>>) => {
	const product =
		res.preSaleProduct ??
		(res.preSaleProductId != null
			? {
					preSaleProductId: Number(res.preSaleProductId),
					product: { name: res.preSaleProductName ?? `ID: ${res.preSaleProductId}` },
					startDate: res.preSaleProductStartDate ? new Date(res.preSaleProductStartDate) : undefined,
					endDate: res.preSaleProductEndDate ? new Date(res.preSaleProductEndDate) : undefined,
					discountPrice: res.preSaleProductDiscountPrice ?? undefined,
				}
			: null);

	if (!product?.preSaleProductId) return;

	setProducts((prev) => (prev.some((p) => p.preSaleProductId === product.preSaleProductId) ? prev : [product, ...prev]));
};
