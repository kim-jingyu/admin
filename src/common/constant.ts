export const DEFAULT_LOCALE = "jp"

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
