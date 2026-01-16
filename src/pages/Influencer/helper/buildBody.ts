import { Collaboration } from 'enum/collaboration';
import { CreateInfluencerPreSaleProduct } from 'apis/interface/influencer';
import { PreSaleProduct } from '../interface';

type PricingPreview = {
	previewStartDate: Date | null;
	previewEndDate: Date | null;
	previewDiscountPrice: number | null;
};

const toNullableNumber = (v: unknown) => (v == null ? null : Number(v));

export const buildBaseBody = (form: PreSaleProduct): CreateInfluencerPreSaleProduct => {
	return {
		influencerId: form.influencerId,
		preSaleProductId: Number(form.preSaleProductId),
		collaboration: form.collaboration,
		isActive: Boolean(form.isActive),
		commissionRate: Number(form.commissionRate),
	};
};

export const applyCollaboratedFields = (body: CreateInfluencerPreSaleProduct, form: PreSaleProduct) => {
	body.startDate = form.startDate;
	body.endDate = form.endDate;
	body.discountPrice = toNullableNumber(form.discountPrice);
	body.images = form.images;
	body.contents = form.contents?.ops ?? null;
	body.description = form.description;
};

/**
 * EditMode에서 NORMAL이면 preview 값을 사용하고,
 * COLLABORATED이면 form 값을 사용
 */
export const applyEditModePolicy = (
	body: CreateInfluencerPreSaleProduct,
	params: {
		isEditMode: boolean;
		form: PreSaleProduct;
		preview: PricingPreview;
	},
) => {
	const { isEditMode, form, preview } = params;
	if (!isEditMode) return;
	if (form.collaboration === Collaboration.NORMAL) {
		body.startDate = preview.previewStartDate;
		body.endDate = preview.previewEndDate;
		body.discountPrice = preview.previewDiscountPrice == null ? null : Number(preview.previewDiscountPrice);
		return;
	}
	body.startDate = form.startDate;
	body.endDate = form.endDate;
	body.discountPrice = form.discountPrice == null ? null : Number(form.discountPrice);
	body.images = form.images;
	body.contents = form.contents?.ops ?? null;
	body.description = form.description;
};

/**
 * 최종 body 생성 (한 번에 사용하고 싶을 때)
 */
export const buildInfluencerPreSaleProductBody = (params: {
	form: PreSaleProduct;
	isEditMode: boolean;
	preview: PricingPreview;
}): CreateInfluencerPreSaleProduct => {
	const { form, isEditMode, preview } = params;
	const body = buildBaseBody(form);
	if (form.collaboration === Collaboration.COLLABORATED) {
		applyCollaboratedFields(body, form);
	}
	applyEditModePolicy(body, { isEditMode, form, preview });
	console.log('body', body);
	return body;
};
