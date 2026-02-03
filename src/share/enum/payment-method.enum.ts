export enum PaymentMethod {
	CREDIT_CARD = '신용카드',
	BANK_TRANSFER = '계좌이체',
	PAYPAL = '페이팔',
	GOOGLE_PAY = '구글 페이',
	APPLE_PAY = '애플 페이',
	PAYPAY = '일본 PayPay',
	KAKAO_PAY = '카카오 페이',
	KOMOJU_KONBINI = '코모주 편의점 결제',
}

export enum PaymentMethodEn {
	CREDIT_CARD = 'CREDIT_CARD', // 신용카드
	BANK_TRANSFER = 'BANK_TRANSFER', // 계좌이체
	PAYPAL = 'PAYPAL', // 페이팔
	GOOGLE_PAY = 'GOOGLE_PAY', // 구글 페이
	APPLE_PAY = 'APPLE_PAY', // 애플 페이
	PAYPAY = 'PAYPAY', // 일본 PayPay
	KAKAO_PAY = 'KAKAO_PAY', // 카카오 페이
	KOMOJU_KONBINI = 'KOMOJU_KONBINI', // 코모주 편의점 결제
	KOMOJU_PAY_EASY = 'KOMOJU_PAY_EASY', // 코모주 ATM 송금 결제
	KOMOJU_BANK_TRANSFER = 'KOMOJU_BANK_TRANSFER', //코모주 은행 계좌 이체
	KOMOJU_PAIDY = 'KOMOJU_PAIDY', //코모주 후불 결제
}

export const mapPaymentMethod = (method: PaymentMethod) => {
	return PaymentMethod[method];
};
