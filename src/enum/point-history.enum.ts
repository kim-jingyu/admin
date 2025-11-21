export enum PointHistoryType {
	ADD = "ADD",
	USE = "USE",
	PENDING = "PENDING",
	EXPIRED = "EXPIRED",
	REVOKED = "REVOKED",
}

export enum PointHistoryDetailType {
    ADD_LINE_FRIEND = 'ADD_LINE_FRIEND',
    ADD_PURCHASE_CONFIRM = 'ADD_PURCHASE_CONFIRM',
    ADD_REVIEW_WRITE = 'ADD_REVIEW_WRITE',
    REVOKED_REVIEW_DELETE = 'REVOKED_REVIEW_DELETE',
    ADD_SIGNUP = 'ADD_SIGNUP',
    USE_PURCHASE_POINT = 'USE_PURCHASE_POINT',
    PENDING_ON_PURCHASE = 'PENDING_ON_PURCHASE',
}

export enum PointHistoryTypeToKo {
	ADD = "적립",
	USE = "사용",
	PENDING = "대기",
	EXPIRED = "만료",
	REVOKED = "철회",
}

export enum PointHistoryDetailTypeToKo {
    ADD_LINE_FRIEND = '라인 친구 추가시, 포인트 적립',
    ADD_PURCHASE_CONFIRM = '구매 확정시, 포인트 적립',
    ADD_REVIEW_WRITE = '리뷰 작성시, 포인트 적립',
    REVOKED_REVIEW_DELETE = '리뷰 삭제시, 포인트 회수',
    ADD_SIGNUP = '회원 가입시, 포인트 적립',
    USE_PURCHASE_POINT = '포인트 사용시, 포인트 차감',
    PENDING_ON_PURCHASE = '구매시, 포인트 적립 대기',
}
