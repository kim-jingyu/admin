import {
	InfluencerShipmentStatus,
	OrderActionStatus,
	OrderActionType,
	OrderCancelReason,
	OrderCancelStatus,
	OrderExchangeStatus,
	OrderItemStatus,
	OrderReturnReason,
	OrderReturnStatus,
} from './enums';

// 주문 아이템 상태
export const getOrderItemStatusLabel = (status: OrderItemStatus | string): string => {
	switch (status) {
		case OrderItemStatus.PENDING:
			return '결제 대기';
		case OrderItemStatus.PAYMENT_WAITING:
			return '입금 대기 중 (계좌이체)';
		case OrderItemStatus.PAYMENT_EXPIRED:
			return '기간 만료 (계좌이체)';
		case OrderItemStatus.PAID:
			return '결제 완료';
		case OrderItemStatus.PREPARING:
			return '상품 준비 중';
		case OrderItemStatus.SHIPPED:
			return '배송 중';
		case OrderItemStatus.DELIVERED:
			return '배송 완료';
		case OrderItemStatus.CONFIRMED:
			return '구매 확정';
		case OrderItemStatus.KONBINI_PREPARING:
			return '결제 대기 중 (편의점)';
		case OrderItemStatus.KONBINI_EXPIRED:
			return '기간 만료 (편의점)';
		case OrderItemStatus.CANCEL_REQUESTED:
			return '취소 요청';
		case OrderItemStatus.CANCELED_PENDING:
			return '취소 승인 요청';
		case OrderItemStatus.CANCELED:
			return '취소 완료';
		case OrderItemStatus.RETURN_REQUESTED:
			return '반품 요청';
		case OrderItemStatus.RETURNED_PENDING:
			return '반품 승인 요청';
		case OrderItemStatus.RETURN_PICKUP_PENDING:
			return '반품 수거 요청';
		case OrderItemStatus.RETURNED:
			return '반품 완료';
		case OrderItemStatus.EXCHANGE_REQUESTED:
			return '교환 요청';
		case OrderItemStatus.EXCHANGE_PICKUP_PENDING:
			return '교환 수거 요청';
		case OrderItemStatus.EXCHANGED:
			return '교환 완료';
		case OrderItemStatus.DELIVERY_FAILED:
			return '배송 실패';
		case OrderItemStatus.REDELIVERY:
			return '재배송';

		default:
			return status;
	}
};

export const getInfluencerShipmentStatusLabel = (status: InfluencerShipmentStatus | string): string => {
	switch (status) {
		case InfluencerShipmentStatus.PENDING:
			return '대기 중';
		case InfluencerShipmentStatus.PREPARING:
			return '상품 준비 중';
		case InfluencerShipmentStatus.SHIPPED:
			return '배송 중';
		case InfluencerShipmentStatus.DELIVERED:
			return '배송 완료';
		case InfluencerShipmentStatus.DELIVERY_FAILED:
			return '배송 실패';
		default:
			return status;
	}
};

// 취소 상태
export const getOrderCancelStatusLabel = (status: OrderCancelStatus | string): string => {
	switch (status) {
		case OrderCancelStatus.REQUESTED:
			return '취소 요청';
		case OrderCancelStatus.APPROVED:
			return '취소 승인';
		case OrderCancelStatus.IN_PROGRESS:
			return '취소중';
		case OrderCancelStatus.COMPLETED:
			return '취소 완료';
		case OrderCancelStatus.REJECTED:
			return '취소 철회';
		case OrderCancelStatus.FORCED_IN_PROGRESS:
			return '직권 취소중';
		case OrderCancelStatus.FORCED_COMPLETED:
			return '직권 취소 완료';
		default:
			return status;
	}
};

// 반품 상태
export const getOrderReturnStatusLabel = (status: OrderReturnStatus | string): string => {
	switch (status) {
		case OrderReturnStatus.REQUESTED:
			return '반품 요청';
		case OrderReturnStatus.APPROVED:
			return '반품 승인';
		case OrderReturnStatus.PICKING_UP:
			return '수거 중';
		case OrderReturnStatus.PICKED_UP:
			return '수거 완료';
		case OrderReturnStatus.WITHDRAWN:
			return '반품 철회';
		case OrderReturnStatus.COMPLETED:
			return '반품 완료';
		case OrderReturnStatus.REJECTED:
			return '반품 거절';
		default:
			return status;
	}
};

// 교환 상태
export const getOrderExchangeStatusLabel = (status: OrderExchangeStatus | string): string => {
	switch (status) {
		case OrderExchangeStatus.REQUESTED:
			return '교환 요청';
		case OrderExchangeStatus.APPROVED:
			return '교환 승인';
		case OrderExchangeStatus.PICKING_UP:
			return '수거 중';
		case OrderExchangeStatus.PICKED_UP:
			return '수거 완료';
		case OrderExchangeStatus.RESHIPPING:
			return '교환 재배송 중';
		case OrderExchangeStatus.WITHDRAWN:
			return '교환 철회';
		case OrderExchangeStatus.COMPLETED:
			return '교환 완료';
		default:
			return status;
	}
};

// 액션 타입
export const getOrderActionTypeLabel = (type: OrderActionType | string): string => {
	switch (type) {
		case OrderActionType.CANCEL:
			return '취소';
		case OrderActionType.RETURN:
			return '반품';
		case OrderActionType.EXCHANGE:
			return '교환';
		default:
			return type;
	}
};

// 액션 상태
export const getOrderActionStatusLabel = (status: OrderActionStatus | string): string => {
	switch (status) {
		case OrderActionStatus.PENDING:
			return '요청 중';
		case OrderActionStatus.APPROVED:
			return '승인';
		case OrderActionStatus.REJECTED:
			return '철회';
		default:
			return status;
	}
};

export const getOrderCancelReasonLabel = (reason: OrderCancelReason | string): string => {
	if (!reason) return '-';

	switch (reason) {
		case OrderCancelReason.CHANGE_OF_MIND:
			return '단순변심';
		case OrderCancelReason.MISTAKE:
			return '주문 실수';
		case OrderCancelReason.DEFECTIVE:
			return '상품 불량';
		case OrderCancelReason.DELAY:
			return '배송 지연';
		case OrderCancelReason.SOLD_OUT:
			return '상품 품절';
		case OrderCancelReason.ETC:
			return '기타';
		default:
			return reason;
	}
};

export const getOrderReturnReasonLabel = (reason: OrderReturnReason | string): string => {
	if (!reason) return '-';

	switch (reason) {
		case OrderReturnReason.CHANGE_OF_MIND:
			return '단순 변심';
		case OrderReturnReason.DEFECTIVE:
			return '상품 불량/하자';
		case OrderReturnReason.WRONG_ITEM:
			return '오배송';
		case OrderReturnReason.DELAYED:
			return '배송 지연';
		case OrderReturnReason.ETC:
			return '기타';
		default:
			return reason;
	}
};

export function getOrderActionReasonLabel(action: { type: string; reason?: string }): string {
	if (!action.reason) return '-';

	switch (action.type) {
		case OrderActionType.CANCEL:
			return getOrderCancelReasonLabel(action.reason);
		case OrderActionType.RETURN:
			return getOrderReturnReasonLabel(action.reason);
		case OrderActionType.EXCHANGE:
		default:
			// 기본적으로 그냥 텍스트 반환 (예: 관리자 입력 메시지)
			return action.reason;
	}
}
