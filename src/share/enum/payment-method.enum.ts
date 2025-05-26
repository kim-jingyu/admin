export enum PaymentMethod {
	CREDIT_CARD = "신용카드",
	BANK_TRANSFER = "계좌이체",
	PAYPAL = "페이팔",
	GOOGLE_PAY = "구글 페이",
	APPLE_PAY = "애플 페이",
	PAYPAY = "일본 PayPay",
	KAKAO_PAY = "카카오 페이",
}

export const mapPaymentMethod = (method: PaymentMethod) => {
	return PaymentMethod[method];
};
