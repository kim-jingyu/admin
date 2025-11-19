export enum VisibilityStatus {
    VISIBLE = 'VISIBLE',
    HIDDEN = 'HIDDEN',
    RESERVED = 'RESERVED',
};

export const mapReviewVisibilityToKo = (status: VisibilityStatus) => {
    if (!status) return '-';
    if (status === VisibilityStatus.VISIBLE) return '노출';
    if (status === VisibilityStatus.HIDDEN) return '숨김';
    if (status === VisibilityStatus.RESERVED) return '예약';
    return status;
}