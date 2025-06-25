export enum ProductStatusEnum {
	PENDING = "PENDING", // '승인대기',
	REJECTED = "REJECTED", // '승인거절',
	WAITING_FOR_SALE = "WAITING_FOR_SALE", //'판매대기',
	ON_SALE = "ON_SALE", // '판매중',
	SOLD_OUT = "SOLD_OUT", //'품절',
	SALE_STOPPED = "SALE_STOPPED", //'판매중지',
	SALE_ENDED = "SALE_ENDED", //'판매종료',
	SALE_PROHIBITED = "SALE_PROHIBITED", //'판매금지',
	EXPIRED = "EXPIRED", // '이전 버전',
}

export enum ProductStatusToKoEnum {
	PENDING = "승인대기", // '승인대기',
	REJECTED = "승인거절", // '승인거절',
	WAITING_FOR_SALE = "판매대기", //'판매대기',
	ON_SALE = "판매중", // '판매중',
	SOLD_OUT = "판매중", //'판매중',
	SALE_STOPPED = "판매중지", //'판매중지',
	SALE_ENDED = "판매종료", //'판매종료',
	SALE_PROHIBITED = "판매금지", //'판매금지',
	EXPIRED = "이전 버전", // '이전 버전',
}
