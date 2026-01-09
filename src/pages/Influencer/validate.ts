import { toast } from 'react-toastify';
import { Collaboration } from 'enum/collaboration';
import { PreSaleProduct } from './interface';

const toValidDate = (v: unknown): Date | null => {
	if (!v) return null;
	const d = v instanceof Date ? v : new Date(v as any);
	return Number.isNaN(d.getTime()) ? null : d;
};

export const validateInfluencerPreSaleProduct = (form: PreSaleProduct) => {
	if (!form.influencerId) {
		toast.warn('인플루언서를 선택해 주세요.');
		return false;
	}
	if (form.preSaleProductId == null) {
		toast.warn('상품을 선택해 주세요.');
		return false;
	}
	const commissionRate = form.commissionRate;
	if (commissionRate == null || Number.isNaN(commissionRate)) {
		toast.warn('수수료를 입력해 주세요.');
		return false;
	}
	if (commissionRate < 0) {
		toast.warn('수수료는 0 이상이어야 합니다.');
		return false;
	}
	if (form.collaboration === Collaboration.COLLABORATED) {
		const start = toValidDate(form.startDate);
		const end = toValidDate(form.endDate);

		if (!start) {
			toast.warn('시작일을 입력해 주세요.');
			return false;
		}
		if (!end) {
			toast.warn('종료일을 입력해 주세요.');
			return false;
		}
		if (start.getTime() >= end.getTime()) {
			toast.warn('종료일은 시작일보다 늦어야 합니다.');
			return false;
		}

		const discountPrice = form.discountPrice;
		if (discountPrice == null || Number.isNaN(discountPrice)) {
			toast.warn('할인가격을 입력해 주세요.');
			return false;
		}
		if (discountPrice < 0) {
			toast.warn('할인가격은 0 이상이어야 합니다.');
			return false;
		}
	}

	return true;
};
