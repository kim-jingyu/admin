export enum PointHistoryType {
	ADD = "ADD",
	USE = "USE",
	PENDING = "PENDING",
	EXPIRED = "EXPIRED",
	REVOKED = "REVOKED",
}

export enum PointHistoryDetailType {
	ADD_LINE_FRIEND = "ADD_LINE_FRIEND",
	ADD_PURCHASE_CONFIRM = "ADD_PURCHASE_CONFIRM",
	ADD_REVIEW_WRITE = "ADD_REVIEW_WRITE",
	REVOKE_REVIEW_DELETE = "REVOKE_REVIEW_DELETE",
	ADD_SIGNUP = "ADD_SIGNUP",
	USE_PURCHASE_POINT = "USE_PURCHASE_POINT",
	ADD_ORDER_CANCEL = "ADD_ORDER_CANCEL",
	ETC = "ETC",
}

export enum PointHistoryTypeToKo {
	ADD = "적립",
	USE = "사용",
	PENDING = "대기",
	EXPIRED = "만료",
	REVOKED = "철회",
}

export enum PointHistoryDetailTypeToKo {
	ADD_LINE_FRIEND = "라인 친구 추가시, 포인트 적립",
	ADD_PURCHASE_CONFIRM = "구매 확정시, 포인트 적립",
	ADD_REVIEW_WRITE = "리뷰 작성시, 포인트 적립",
	REVOKE_REVIEW_DELETE = "리뷰 삭제시, 포인트 회수",
	ADD_SIGNUP = "회원 가입시, 포인트 적립",
	USE_PURCHASE_POINT = "포인트 사용시, 포인트 차감",
	ADD_ORDER_CANCEL = "취소 완료시, 포인트 적립",
	ETC = "기타",
}
