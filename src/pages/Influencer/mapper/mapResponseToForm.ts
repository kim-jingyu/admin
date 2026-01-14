import { PreSaleProduct } from '../interface';

export const mapResponseToForm = (res: any): PreSaleProduct => {
	const influencerId = res.influencerId ?? res.influencer?.influencerId ?? '';

	const preSaleProductId =
		res.preSaleProductId != null
			? Number(res.preSaleProductId)
			: res.preSaleProduct?.preSaleProductId != null
				? Number(res.preSaleProduct.preSaleProductId)
				: null;
	return {
		...res,
		influencerId,
		preSaleProductId,
		contents: res.contents,
		startDate: res.startDate ? new Date(res.startDate) : null,
		endDate: res.endDate ? new Date(res.endDate) : null,
		images: (res.images ?? [])
			.slice()
			.sort((a, b) => a.displayOrder - b.displayOrder)
			.map((img: any) => img.imageUrl),
	};
};
