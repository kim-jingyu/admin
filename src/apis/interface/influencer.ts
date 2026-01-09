import { Collaboration } from 'enum/collaboration';

export interface CreateInfluencerPreSaleProduct {
	/** Influencer ID */
	influencerId: string;

	/** PreSaleProduct ID */
	preSaleProductId: number;

	/** 프로모션 시작일 */
	startDate?: Date;

	/** 프로모션 종료일 */
	endDate?: Date;

	/** 수수료율 (0-100) */
	commissionRate: number;

	/** 인플루언서 전용 할인가격 */
	discountPrice?: number;

	/** 인플루언서 전용 프리세일 상품 설명 */
	description?: string;

	/** 인플루언서 전용 프리세일 상품 컨텐츠 */
	contents?: Record<string, any>;

	/** 인플루언서 프리세일 상품 이미지 (최대 5개) */
	images?: string[];

	/** 인플루언서 상품 콜라보 여부 */
	collaboration: Collaboration;

	/** 활성화 여부 */
	isActive: boolean;
}

/**
 * 프론트에서 사용하는 인플루언서 프리세일 상품 수정 DTO
 * - form state
 * - API request body 공용
 */
export interface UpdateInfluencerPreSaleProductDto {
	/** 프로모션 시작일 */
	startDate?: Date | null;

	/** 프로모션 종료일 */
	endDate?: Date | null;

	/** 수수료율 (0 이상) */
	commissionRate: number | null;

	/** 인플루언서 전용 프리세일 상품 설명 */
	description?: string;

	/** 인플루언서 전용 할인가격 */
  discountPrice?: number | null;

	/**
	 * 인플루언서 전용 프리세일 상품 컨텐츠
	 * (Quill editor 결과물)
	 */
	contents?: Record<string, any> | null;

	/** 인플루언서 프리세일 상품 이미지 URL 목록 */
	images?: string[];

	/** 인플루언서 상품 콜라보 여부 */
	collaboration: Collaboration;
}
