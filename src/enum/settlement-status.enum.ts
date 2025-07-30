export enum SettlementStatus {
	PENDING = "PENDING", // 정산 대기
	COMPLETED = "COMPLETED", // 정산 완료
	FAILED = "FAILED", // 정산 실패
}

export enum SettlementStatusToKo {
	PENDING = "정산 대기",
	COMPLETED = "정산 완료",
	FAILED = "정산 실패",
}

export enum SettlementStatusToJa {
	PENDING = "精算待ち",
	COMPLETED = "精算完了",
	FAILED = "精算失敗",
}
