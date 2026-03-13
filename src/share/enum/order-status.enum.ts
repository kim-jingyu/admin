export enum OrderStatus {
	PENDING = "결제 대기 중",
	PAID = "결제 완료",
	SHIPPED = "배송 중",
	DELIVERED = "배송 완료",
	CONFIRMED = "구매 확정",
	CANCELED = "주문 취소",
	RETURNED = "반품",
	EXCHANGED = "교환",
	REDELIVERY = "재배송",
}

export const mapOrderStatus = (status: OrderStatus) => {
	return OrderStatus[status];
};
