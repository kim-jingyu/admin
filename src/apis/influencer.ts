import authClient from './axios/auth';
import { CreateInfluencerPreSaleProduct, UpdateInfluencerPreSaleProductDto } from './interface/influencer';

interface offsetParams {
	page: number;
	limit: number;
	influencerId?: string;
	influencerName?: string;
	influencerPreSaleProductId?: string;
	productName?: string;
}

export const getInfluencerPreSaleProductList = async (params: offsetParams) => {
	const ret = await authClient.get(`/influencer-pre-sale-products`, { params });
	return {
		items: ret.data.data.items,
		page: ret.data.data.page || 1,
		total: ret.data.data.total,
	};
};

export const createInfluencerPreSaleProduct = async (body: CreateInfluencerPreSaleProduct) => {
	return authClient.post('influencer-pre-sale-products', body);
};

export const updateInfluencerPreSaleProduct = async (id: number, body: UpdateInfluencerPreSaleProductDto) => {
	await authClient.put(`influencer-pre-sale-products/${id}`, body);
};

export const deleteInfluencerPreSaleProduct = async (data: { influencerPreSaleProductId: number }) => {
	await authClient.delete(`influencer-pre-sale-products/${data.influencerPreSaleProductId}`);
};

export const getInfluencerPreSaleProduct = async (id: number) => {
	const ret = await authClient.get(`influencer-pre-sale-products/${id}`);
	return ret.data.data;
};

export const updateInfluencerPreSaleProductIsActive = async (id: number, isActive: boolean) => {
	await authClient.patch(`/influencer-pre-sale-products/${id}/active`, { isActive });
};

export const getInfluences = async ({ params }: { params: offsetParams }) => {
	const ret = await authClient.get(`/influencers`, { params });
	return {
		items: ret.data.data.items,
		page: ret.data.data.page || 1,
		total: ret.data.data.total,
	};
};
