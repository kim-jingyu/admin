import { createInfluencerPreSaleProduct, updateInfluencerPreSaleProduct } from 'apis/influencer';
import { CreateInfluencerPreSaleProduct } from 'apis/interface/influencer';

export const saveInfluencerPreSaleProduct = async (params: {
	isEditMode: boolean;
	id?: string;
	body: CreateInfluencerPreSaleProduct;
}): Promise<string> => {
	const { isEditMode, id, body } = params;
	if (isEditMode && id) {
		await updateInfluencerPreSaleProduct(Number(id), body);
		return id;
	}
	const created = await createInfluencerPreSaleProduct(body);
	return String(created.data.data.influencerPreSaleProductId);
};
