import { render } from "@testing-library/react";
import { STORE_DOMAIN } from "common/config";
import { getOrderItemStatusLabel } from "common/labels";
import { Column } from "components/Table/Simple";
import { formatDateTime, formatDollar } from "components/Table/Simple/presets";
import React from "react";
import { Link } from "react-router-dom";
import { formatCurrency } from "utils/strUtil";

export const columns: Column[] = [
	{
		field: "orderItemId",
		label: "주문상세ID",
		visible: true,
	},
	{
		field: "order.orderId",
		label: "주문ID",
		visible: true,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		render: (value) => getOrderItemStatusLabel(value) || "",
	},
	{
		field: "seller.name",
		label: "판매자",
		visible: true,
	},
	{
		field: "product.productId",
		label: "상품번호",
		visible: true,
		render: (value, field, row) => {
			const url = STORE_DOMAIN + "/product/" + value;
			return (
				<Link to={url} target="_blank" className="inline-block text-rose-600 px-6 py-2 rounded transition">
					{value}
				</Link>
			);
		},
	},
	{
		field: "product.name",
		label: "주문 상품",
		visible: true,
	},
	{
		field: "productOptionValue",
		label: "옵션",
		visible: true,
	},
	{
		field: "quantity",
		label: "수량",
		visible: true,
	},
	{
		field: "order.payment_method",
		label: "결제 방법",
		visible: true,
		render: (value) => (value === "CREDIT_CARD" ? "신용카드" : value || "미지정"),
	},
	{
		field: "price",
		label: "상품가",
		visible: true,
		render: (value) => formatCurrency(Number(value) || 0, "ja"), // 기본값 0, 일본 엔화로 포맷
		align: "right",
	},
	{
		field: "shippingFee",
		label: "배송비",
		visible: true,
		render: (value) => formatCurrency(Number(value) || 0, "ja"), // shippingGroup.shippingFee 사용
		align: "right",
	},
	// {
	// 	field: "order.finalPayment",
	// 	label: "최종 결제금액",
	// 	visible: true,
	// 	render: (value) => formatCurrency(Number(value) || 0, "ja"), // 기본값 0
	// 	align: "right",
	// },
	{
		field: "order.user.userId",
		label: "구매자",
		visible: true,
	},
	{
		field: "recipientName",
		label: "수령인",
		visible: true,
	},
	{
		field: "recipientPhone",
		label: "연락처",
		visible: true,
	},
	{
		field: "shippingAddress",
		label: "배송지",
		visible: true,
		render: (value) => (value && value.length > 15 ? `${value.slice(0, 15)}...` : value || "미입력"),
	},
	{
		field: "shippingCompany",
		label: "배송사",
		visible: true,
		// render: (value) => value || "없음",
	},
	{
		field: "trackingNumber",
		label: "운송장 번호",
		visible: true,
		// render: (value) => value || "없음",
	},
	{
		field: "createdAt",
		label: "주문일",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "deliveredAt",
		label: "배송완료일",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "confirmedAt",
		label: "구매확정일",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "updatedAt",
		label: "수정일",
		visible: true,
		render: formatDateTime,
	},
	{
		field: "order",
		label: "주문",
		visible: false,
	},
	{
		field: "product",
		label: "주문",
		visible: false,
	},
	{
		field: "seller",
		label: "판매자",
		visible: false,
	},
	{
		field: "shippingGroup",
		label: "배송정보",
		visible: false,
	},
];

export enum PaymentStatus {
	PENDING = "결제 대기",
	COMPLETED = "결제 완료",
	FAILED = "결제 실패",
	CANCELED = "결제 취소",
}

export enum PaymentMethod {
	CREDIT_CARD = "신용카드",
	BANK_TRANSFER = "계좌이체",
	PAYPAL = "페이팔",
	GOOGLE_PAY = "구글 페이",
	APPLE_PAY = "애플 페이",
	PAYPAY = "일본 PayPay",
	KAKAO_PAY = "카카오 페이",
}

export enum OrderStatus {
	PENDING = "결제 대기 중", 
	PAID = "결제 완료", 
	SHIPPED = "배송 중", 
	DELIVERED = "배송 완료",
	CONFIRMED = "구매 확정", 
	CANCELED = "주문 취소", 
	RETURNED = "반품", 
	EXCHANGED = "교환", 
}

const mapOrderStatus = (status: OrderStatus) => {
	return OrderStatus[status];
};

const mapPaymentStatus = (status: PaymentStatus) => {
	return PaymentStatus[status];
};

const mapPaymentMethod = (method: PaymentMethod) => {
	return PaymentMethod[method];
};
export const paymentColumns = [
	{
		field: "paymentId",
		label: "결제ID",
		visible: true,
	},
	{
		field: "paymentMethod",
		label: "결제 방법",
		visible: true,
		render: mapPaymentMethod,
	},
	{
		field: "status",
		label: "상태",
		visible: true,
		render: mapPaymentStatus,
	},
	{
		field: "amount",
		label: "결제 총액",
		visible: true,
	},
	{
		field: "taxAmount",
		label: "세금 총액",
		visible: true,
	},
	{
		field: "feeAmount",
		label: "수수료 금액",
		visible: true,
	},
	{
		field: "taxFreeAmount",
		label: "세금 수수료 금액",
		visible: true,
	},
	{
		field: "order.orderId",
		label: "주문 번호",
		visible: true,
	},
	{
		field: "order.status",
		label: "주문 상태",
		visible: true,
		render: mapOrderStatus,
	},
	{
		field: "order.recipientName",
		label: "결제자",
		visible: true,
	},
	{
		field: "order.recipientPhone",
		label: "결제자 연락처",
		visible: true,
	},
	{
		field: "createdAt",
		label: "결제일",
		visible: true,
		render: formatDateTime,
	},
];
