export interface VariantOption {
	quantity: number;
	attributes: { attributeTypeId: number; attributeValueId: number }[];
	additionalPrice: number;
}

export const generateVariantOptions = (options: { [typeId: number]: Set<number> }, initialQuantity = 0, additionalPrice = 0): VariantOption[] => {
	const entries = Object.entries(options).map(([typeId, vals]) => ({
		typeId: Number(typeId),
		valueIds: Array.from(vals),
	}));

	const results: VariantOption[] = [];

	const backtrack = (idx: number, path: { attributeTypeId: number; attributeValueId: number }[]) => {
		if (idx === entries.length) {
			results.push({
				quantity: initialQuantity,
				attributes: [...path],
				additionalPrice,
			});
			return;
		}
		for (const vid of entries[idx].valueIds) {
			path.push({ attributeTypeId: entries[idx].typeId, attributeValueId: vid });
			backtrack(idx + 1, path);
			path.pop();
		}
	};

	if (entries.length > 0) backtrack(0, []);

	return results;
};
