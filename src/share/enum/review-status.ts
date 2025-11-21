export enum ReviewStatus {
    NORMAL = 'NORMAL',
    REPORTED = 'REPORTED',
    BLIND = 'BLIND',
    REJECTED = 'REJECTED',
}

export const mapReviewStatusToKo = (status: ReviewStatus) => {
    if (!status) return "-";
    if (status === ReviewStatus.NORMAL) return "정상";
    if (status === ReviewStatus.REPORTED) return "신고됨";
    if (status === ReviewStatus.BLIND) return "블라인드 처리";
    if (status === ReviewStatus.REJECTED) return "거절";
    return status;
}