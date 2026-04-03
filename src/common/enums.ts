export enum ProductStatusEnum {
	PENDING = 'PENDING', // '승인대기',
	REJECTED = 'REJECTED', // '승인거절',
	WAITING_FOR_SALE = 'WAITING_FOR_SALE', //'판매대기',
	ON_SALE = 'ON_SALE', // '판매중',
	SOLD_OUT = 'SOLD_OUT', //'품절',
	SALE_STOPPED = 'SALE_STOPPED', //'판매중지',
	SALE_ENDED = 'SALE_ENDED', //'판매종료',
	SALE_PROHIBITED = 'SALE_PROHIBITED', //'판매금지',
}

export enum ProductStatusToKoEnum {
	PENDING = '승인대기', // '승인대기',
	REJECTED = '승인거절', // '승인거절',
	WAITING_FOR_SALE = '판매대기', //'판매대기',
	ON_SALE = '판매중', // '판매중',
	SOLD_OUT = '품절', //'품절',
	SALE_STOPPED = '판매중지', //'판매중지',
	SALE_ENDED = '판매종료', //'판매종료',
	SALE_PROHIBITED = '판매금지', //'판매금지',
	EXPIRED = '이전 버전', // '이전 버전',
}

export enum OrderStatus {
	PENDING = 'PENDING', // 결제 대기 중
	PAID = 'PAID', // 결제 완료
	SHIPPED = 'SHIPPED', // 배송 중
	DELIVERED = 'DELIVERED', // 배송 완료
	CONFIRMED = 'CONFIRMED', // 구매 확정
	CANCELED = 'CANCELED', // 주문 취소
	RETURNED = 'RETURNED', // 반품
	EXCHANGED = 'EXCHANGED', // 교환
}

export enum OrderItemStatus {
	PENDING = 'PENDING', // 결제 전
	PAID = 'PAID', // 결제 완료
	PREPARING = 'PREPARING', // 상품 준비 중
	SHIPPED = 'SHIPPED', // 배송 중
	DELIVERED = 'DELIVERED', // 배송 완료
	CONFIRMED = 'CONFIRMED', // 구매 확정

	PAYMENT_WAITING = 'PAYMENT_WAITING', // 입금 대기 중 (계좌이체 입금 대기)
	PAYMENT_EXPIRED = 'PAYMENT_EXPIRED', // 기간 만료 (계좌이체 입금 기한 초과)
	PAYMENT_COMPLETED = 'PAYMENT_COMPLETED', // 입금 확인 (가상계좌 입금 완료)

	KONBINI_PREPARING = 'KONBINI_PREPARING', // 편의점 결제 대기 중
	KONBINI_EXPIRED = 'KONBINI_EXPIRED', // 편의점 결제 기간 만료
	KONBINI_COMPLETED = 'KONBINI_COMPLETED', // 편의점 결제 확인

	CANCEL_REQUESTED = 'CANCEL_REQUESTED', // 취소 요청
	CANCELED_PENDING = 'CANCELED_PENDING', // 취소중
	CANCELED = 'CANCELED', // 취소 완료
	CANCEL_CHANGE_REASON = 'CANCEL_CHANGE_REASON',
	CANCEL_WITHDRAW = 'CANCEL_WITHDRAW',
	RETURN_REQUESTED = 'RETURN_REQUESTED', // 반품 요청
	RETURNED_PENDING = 'RETURNED_PENDING', // 반품환불중
	RETURN_PICKUP_PENDING = 'RETURN_PICKUP_PENDING', // 반품 수거 요청
	RETURNED = 'RETURNED', // 반품 완료
	RETURN_CHANGE_REASON = 'RETURN_CHANGE_REASON',
	RETURN_WITHDRAW = 'RETURN_WITHDRAW',
	EXCHANGE_REQUESTED = 'EXCHANGE_REQUESTED', // 교환 요청
	EXCHANGE_PICKUP_PENDING = 'EXCHANGE_PICKUP_PENDING', // 교환 수거 요청
	EXCHANGED = 'EXCHANGED', // 교환 완료
	EXCHANGE_CHANGE_REASON = 'EXCHANGE_CHANGE_REASON',
	EXCHANGE_WITHDRAW = 'EXCHANGE_WITHDRAW',
	EXCHANGE_REDELIVERY = 'EXCHANGE_REDELIVERY',
	DELIVERY_FAILED = 'DELIVERY_FAILED', // 배송 실패
	GET_SHIPPING_HISTORY = 'GET_SHIPPING_HISTORY', // 배송 내역 조회
	REDELIVERY = 'REDELIVERY',
}

export type OrderItemStatusType = {
	code: OrderItemStatus;
	label: string;
};

export const OrderItemStatuses: OrderItemStatusType[] = [
	{ code: OrderItemStatus.PENDING, label: '결제 전' },
	{ code: OrderItemStatus.PAYMENT_WAITING, label: '입금대기중' },
	{ code: OrderItemStatus.PAYMENT_EXPIRED, label: '기간 만료(계좌 이체)' },
	{ code: OrderItemStatus.PAYMENT_COMPLETED, label: '입금 확인' },
	{ code: OrderItemStatus.PAID, label: '결제 완료' },
	{ code: OrderItemStatus.PREPARING, label: '상품 준비 중' },
	{ code: OrderItemStatus.SHIPPED, label: '배송 승인 요청' },
	{ code: OrderItemStatus.DELIVERED, label: '배송 완료' },
	{ code: OrderItemStatus.CONFIRMED, label: '구매 확정' },
	{ code: OrderItemStatus.CANCEL_REQUESTED, label: '취소 요청' },
	{ code: OrderItemStatus.CANCELED_PENDING, label: '취소 승인 요청' },
	{ code: OrderItemStatus.CANCELED, label: '취소 완료' },
	{ code: OrderItemStatus.CANCEL_CHANGE_REASON, label: '취소 사유 변경' },
	{ code: OrderItemStatus.CANCEL_WITHDRAW, label: '취소 철회' },
	{ code: OrderItemStatus.RETURN_REQUESTED, label: '반품 요청' },
	{ code: OrderItemStatus.RETURNED_PENDING, label: '반품 승인 요청' },
	{ code: OrderItemStatus.RETURN_PICKUP_PENDING, label: '반품 수거 요청' },
	{ code: OrderItemStatus.RETURNED, label: '반품 완료' },
	{ code: OrderItemStatus.RETURN_CHANGE_REASON, label: '반품 사유 변경' },
	{ code: OrderItemStatus.RETURN_WITHDRAW, label: '반품 철회' },
	{ code: OrderItemStatus.EXCHANGE_REQUESTED, label: '교환 요청' },
	{ code: OrderItemStatus.EXCHANGE_PICKUP_PENDING, label: '교환 수거 요청' },
	{ code: OrderItemStatus.EXCHANGED, label: '교환 완료' },
	{ code: OrderItemStatus.EXCHANGE_CHANGE_REASON, label: '교환 사유 변경' },
	{ code: OrderItemStatus.EXCHANGE_WITHDRAW, label: '교환 철회' },
	{ code: OrderItemStatus.EXCHANGE_REDELIVERY, label: '재배송 입력' },
	{ code: OrderItemStatus.DELIVERY_FAILED, label: '배송 실패' },
	{ code: OrderItemStatus.GET_SHIPPING_HISTORY, label: '배송 내역 조회' },
	{ code: OrderItemStatus.REDELIVERY, label: '재배송 처리' },
	{ code: OrderItemStatus.KONBINI_PREPARING, label: '편의점 결제 대기중' },
	{ code: OrderItemStatus.KONBINI_EXPIRED, label: '편의점 결제 기간 만료' },
	{ code: OrderItemStatus.KONBINI_COMPLETED, label: '편의점 결제 확인' },
];

export enum OrderActionType {
	CONFIRMED = 'CONFIRMED', // 구매확정
	CANCEL = 'CANCEL', // 취소 요청
	RETURN = 'RETURN', // 반품 요청
	EXCHANGE = 'EXCHANGE', // 교환 요청
	SHIP = 'SHIP',
	ROLLBACK = 'ROLLBACK',
}

export enum OrderActionStatus {
	PENDING = 'PENDING',
	APPROVED = 'APPROVED',
	REJECTED = 'REJECTED',
}

export enum OrderCancelStatus {
	REQUESTED = 'REQUESTED', // '취소 요청',
	APPROVED = 'APPROVED',
	IN_PROGRESS = 'IN_PROGRESS', // '취소중',
	COMPLETED = 'COMPLETED', // '취소완료',
	REJECTED = 'REJECTED', // '취소철회',
	FORCED_IN_PROGRESS = 'FORCED_IN_PROGRESS', // '직권취소중',
	FORCED_COMPLETED = 'FORCED_COMPLETED', // '직권취소완료',
}

export enum OrderExchangeStatus {
	REQUESTED = 'REQUESTED', // '교환요청',
	APPROVED = 'APPROVED',
	PICKING_UP = 'PICKING_UP', // '수거중',
	PICKED_UP = 'PICKED_UP', // '수거완료',
	RESHIPPING = 'RESHIPPING', // '교환재배송중',
	WITHDRAWN = 'WITHDRAWN', // '교환철회',
	COMPLETED = 'COMPLETED', // '교환완료',
}

export enum OrderReturnStatus {
	REQUESTED = 'REQUESTED', // '반품요청',
	APPROVED = 'APPROVED',
	PICKING_UP = 'PICKING_UP', // '수거중',
	PICKED_UP = 'PICKED_UP', // '수거완료',
	WITHDRAWN = 'WITHDRAWN', // '반품철회',
	COMPLETED = 'COMPLETED', // '반품완료',
	REJECTED = 'REJECTED',
}

export enum ShippingStatus {
	PENDING = 'PENDING',
	SHIPPED = 'SHIPPED',
	DELIVERED = 'DELIVERED',
}

export enum OrderCancelReason {
	CHANGE_OF_MIND = 'CHANGE_OF_MIND', // '단순변심',
	MISTAKE = 'MISTAKE', //'주문 실수',
	DEFECTIVE = 'DEFECTIVE', // 상품 불량
	DELAY = 'DELAY', //'배송 지연',
	SOLD_OUT = 'SOLD_OUT', //'상품 품절',
	ETC = 'ETC', //'기타',
}

export enum OrderReturnReason {
	CHANGE_OF_MIND = 'CHANGE_OF_MIND', // 단순 변심
	DEFECTIVE = 'DEFECTIVE', // 상품 불량/하자
	WRONG_ITEM = 'WRONG_ITEM', // 오배송
	DELAYED = 'DELAYED', // 배송 지연
	ETC = 'ETC', // 기타
}

export enum InfluencerShipmentStatus {
	PENDING = 'PENDING',
	PREPARING = 'PREPARING',
	SHIPPED = 'SHIPPED',
	DELIVERED = 'DELIVERED',
	DELIVERY_FAILED = 'DELIVERY_FAILED',
	RETURN_REQUESTED = 'RETURN_REQUESTED',
}

export enum PreSaleProductStatus {
	PENDING = 'PENDING',
	ACTIVE = 'ACTIVE',
	ENDED = 'ENDED',
}

export enum PreSaleProductStatusToKoEnum {
	PENDING = '판매 대기',
	ACTIVE = '판매중',
	ENDED = '판매 종료',
}

/** 예약상품 승인 여부 (Seller 등록 시 검수) */
export enum PreSaleProductApprovalStatus {
	APPROVAL_PENDING = 'APPROVAL_PENDING',
	APPROVAL_REJECTED = 'APPROVAL_REJECTED',
	APPROVED = 'APPROVED',
}

export enum PreSaleProductApprovalStatusToKoEnum {
	APPROVAL_PENDING = '승인 대기',
	APPROVAL_REJECTED = '승인 거절',
	APPROVED = '승인됨',
}

export enum RedeliveryStatus {
	REQUESTED = 'REQUESTED',
	PREPARING = 'PREPARING',
	SHIPPED = 'SHIPPED',
	DELIVERED = 'DELIVERED',
	CONFIRMED = 'CONFIRMED',
}

export enum ProductType {
	NORMAL = 'NORMAL',
	INFLUENCER_PRODUCT = 'INFLUENCER_PRODUCT',
	PRE_SALE_PRODUCT = 'PRE_SALE_PRODUCT',
	INFLUENCER_PRE_SALE_PRODUCT = 'INFLUENCER_PRE_SALE_PRODUCT',
}

export const redeliveryToKoMap: Record<RedeliveryStatus, string> = {
	[RedeliveryStatus.REQUESTED]: '요청됨',
	[RedeliveryStatus.PREPARING]: '배송준비중',
	[RedeliveryStatus.SHIPPED]: '배송중',
	[RedeliveryStatus.DELIVERED]: '배송완료',
	[RedeliveryStatus.CONFIRMED]: '구매확정',
};

export const redeliveryStatusActionMap: Partial<Record<RedeliveryStatus, RedeliveryStatus>> = {
	[RedeliveryStatus.REQUESTED]: RedeliveryStatus.PREPARING,
	[RedeliveryStatus.PREPARING]: RedeliveryStatus.SHIPPED,
	[RedeliveryStatus.SHIPPED]: RedeliveryStatus.DELIVERED,
	[RedeliveryStatus.DELIVERED]: RedeliveryStatus.CONFIRMED,
};

export const productTypeToKoMap: Record<ProductType, string> = {
	NORMAL: '일반 상품',
	INFLUENCER_PRODUCT: '인플루언서 상품',
	PRE_SALE_PRODUCT: '예약 상품',
	INFLUENCER_PRE_SALE_PRODUCT: '인플루언서 예약 상품',
};
