import { AdminClient } from "apis/admin";
import Modal from "components/Modal";
import React, { useEffect, useState } from "react";
import { CouponStatus } from "share/enum/coupon-status.enum";

// 에러 타입 정의
interface FormErrors {
	code?: string;
	perUserLimit?: string;
	minimumOrderAmount?: string;
	startDate?: string;
	expiryDate?: string;
	discountAmount?: string;
	discountRate?: string;
	maximumDiscountAmount?: string;
}

const CouponModal = ({ isOpen, onClose, onSubmit, initialData }) => {
	const [discountType, setDiscountType] = useState<"amount" | "rate">("amount");
	const [discountAmount, setDiscountAmount] = useState<number>(0);
	const [discountRate, setDiscountRate] = useState("");
	const [maximumDiscountAmount, setMaximumDiscountAmount] = useState("");
	const [code, setCode] = useState("");
	const [perUserLimit, setPerUserLimit] = useState("");
	const [minimumOrderAmount, setMinimumOrderAmount] = useState("");
	const [startDate, setStartDate] = useState("");
	const [expiryDate, setExpiryDate] = useState("");
	const [errors, setErrors] = useState<FormErrors>({});
	const [sellers, setSellers] = useState([]);
	const [sellerId, setSellerId] = useState("");
	const [couponStatus, setCouponStatus] = useState<CouponStatus>(CouponStatus.ACTIVE);

	const resetForm = () => {
		setDiscountType("amount");
		setDiscountAmount(0);
		setDiscountRate("");
		setMaximumDiscountAmount("");
		setCode("");
		setPerUserLimit("");
		setMinimumOrderAmount("");
		setStartDate("");
		setExpiryDate("");
		setSellerId("");
		setErrors({});
	};
	useEffect(() => {
		const fetchData = async () => {
			resetForm();
			const sellerList = await AdminClient.getSellerInfos();
			setSellers(sellerList);
		};
		if (isOpen) {
			fetchData();
		}
	}, [isOpen]);

	useEffect(() => {
		if (isOpen && initialData && sellers.length > 0) {
			setDiscountType(initialData.discountPercentage ? "rate" : "amount");
			setDiscountAmount(initialData.discountAmount ?? 0);
			setDiscountRate(initialData.discountPercentage?.toString() ?? "");
			setMaximumDiscountAmount(initialData.maximumDiscountAmount?.toString() ?? "");
			setCode(initialData.code ?? "");
			setPerUserLimit(initialData.maxRedemptionsPerUser?.toString() ?? "");
			setMinimumOrderAmount(initialData.minimumOrderAmount?.toString() ?? "");
			setStartDate(initialData.startDate?.slice(0, 10) ?? "");
			setExpiryDate(initialData.expiryDate?.slice(0, 10) ?? "");
			setCouponStatus(initialData.status ?? CouponStatus.ACTIVE);
			if (initialData.seller) {
				setSellerId(initialData.seller.sellerId);
			}
		}
	}, [isOpen, initialData, sellers]);
	// 유효성 검사
	const validate = () => {
		const newErrors: FormErrors = {};
		if (!code) newErrors.code = "코드는 필수입니다.";
		// if (!perUserLimit || isNaN(Number(perUserLimit)) || Number(perUserLimit) < 1)
		// 	newErrors.perUserLimit = "유저당 발급수는 1 이상 숫자여야 합니다.";
		if (!minimumOrderAmount || isNaN(Number(minimumOrderAmount)) || Number(minimumOrderAmount) < 0)
			newErrors.minimumOrderAmount = "최소주문금액은 0 이상 숫자여야 합니다.";
		if (!startDate) newErrors.startDate = "쿠폰 사용 시작일을 입력하세요.";
		if (!expiryDate) newErrors.expiryDate = "쿠폰 사용 만료일을 입력하세요.";
		if (startDate && expiryDate && new Date(startDate) >= new Date(expiryDate)) newErrors.expiryDate = "만료일은 시작일보다 이후여야 합니다.";
		if (discountType === "amount") {
			if (!discountAmount || isNaN(Number(discountAmount)) || Number(discountAmount) < 1)
				newErrors.discountAmount = "할인금액은 1 이상 숫자여야 합니다.";
		} else {
			if (!discountRate || isNaN(Number(discountRate)) || Number(discountRate) < 1 || Number(discountRate) > 100)
				newErrors.discountRate = "할인률은 1~100 사이여야 합니다.";
			if (!maximumDiscountAmount || isNaN(Number(maximumDiscountAmount)) || Number(maximumDiscountAmount) < 1)
				newErrors.maximumDiscountAmount = "최대할인금액은 1 이상 숫자여야 합니다.";
		}
		setErrors(newErrors);
		return Object.keys(newErrors).length === 0;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!validate()) return;
		const result = await onSubmit({
			couponId: initialData?.couponId,
			code,
			perUserLimit: perUserLimit === "" ? undefined : Number(perUserLimit),
			minimumOrderAmount: Number(minimumOrderAmount),
			startDate,
			expiryDate,
			discountType,
			discountAmount: Number(discountAmount),
			discountPercentage: discountType === "rate" ? Number(discountRate) : undefined,
			maximumDiscountAmount: discountType === "rate" ? Number(maximumDiscountAmount) : undefined,
			sellerId: sellerId ? Number(sellerId) : undefined,
			status: couponStatus,
		});
		if (result) {
			onClose();
		}
	};

	return (
		<Modal title={initialData ? "쿠폰 수정" : "쿠폰 생성"} isOpen={isOpen} onClose={onClose} showFooter={false} width="w-full max-w-lg">
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="block font-medium mb-1">셀러 선택</label>

					<select value={sellerId} onChange={(e) => setSellerId(e.target.value)} className="w-full px-3 py-2 border rounded">
						<option value="">전체</option>
						{sellers.map((seller) => (
							<option key={seller.sellerId} value={seller.sellerId.toString()}>
								{seller.name}
							</option>
						))}
					</select>
				</div>
				{/* 할인 유형 선택 */}
				<div className="flex gap-4 mb-2">
					<label className="flex items-center cursor-pointer">
						<input
							type="radio"
							name="discountType"
							value="amount"
							checked={discountType === "amount"}
							onChange={() => {
								setDiscountType("amount");
								setDiscountAmount(0);
								setDiscountRate("");
								setMaximumDiscountAmount("");
							}}
							className="hidden"
						/>
						<span
							className={`px-4 py-2 rounded-full border transition-all ${
								discountType === "amount" ? "bg-rose-400 text-white border-rose-400" : "bg-white border-gray-300"
							}`}
						>
							할인금액
						</span>
					</label>
					<label className="flex items-center cursor-pointer">
						<input
							type="radio"
							name="discountType"
							value="rate"
							checked={discountType === "rate"}
							onChange={() => {
								setDiscountType("rate");
								setDiscountRate("");
								setMaximumDiscountAmount("");
								setDiscountAmount(0);
							}}
							className="hidden"
						/>
						<span
							className={`px-4 py-2 rounded-full border transition-all ${
								discountType === "rate" ? "bg-rose-400 text-white border-rose-400" : "bg-white border-gray-300"
							}`}
						>
							할인률
						</span>
					</label>
				</div>

				{/* 할인금액/할인률 입력 */}
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block font-medium mb-1">할인금액</label>
						<input
							type="number"
							min={1}
							className={`w-full px-3 py-2 border rounded ${discountType === "amount" ? "bg-white" : "bg-gray-100 text-gray-400"}`}
							value={discountAmount}
							onChange={(e) => setDiscountAmount(Number(e.target.value))}
							disabled={discountType !== "amount"}
							required={discountType === "amount"}
							placeholder="금액(원)"
						/>
						{errors.discountAmount && <div className="text-xs text-rose-500 mt-1">{errors.discountAmount}</div>}
					</div>
					<div>
						<label className="block font-medium mb-1">할인률 (%)</label>
						<input
							type="number"
							min={1}
							max={100}
							className={`w-full px-3 py-2 border rounded ${discountType === "rate" ? "bg-white" : "bg-gray-100 text-gray-400"}`}
							value={discountRate}
							onChange={(e) => setDiscountRate(e.target.value)}
							disabled={discountType !== "rate"}
							required={discountType === "rate"}
							placeholder="할인률(%)"
						/>
						{errors.discountRate && <div className="text-xs text-rose-500 mt-1">{errors.discountRate}</div>}
					</div>
				</div>
				{/* 최대할인금액 (할인률 선택시만 활성화) */}
				<div>
					<label className="block font-medium mb-1">최대할인금액</label>
					<input
						type="number"
						min={1}
						className={`w-full px-3 py-2 border rounded ${discountType === "rate" ? "bg-white" : "bg-gray-100 text-gray-400"}`}
						value={maximumDiscountAmount}
						onChange={(e) => setMaximumDiscountAmount(e.target.value)}
						disabled={discountType !== "rate"}
						required={discountType === "rate"}
						placeholder="최대할인금액(원)"
					/>
					{errors.maximumDiscountAmount && <div className="text-xs text-rose-500 mt-1">{errors.maximumDiscountAmount}</div>}
				</div>

				{/* 공통 필드 */}
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block font-medium mb-1">코드</label>
						<input
							type="text"
							className="w-full px-3 py-2 border rounded"
							value={code}
							onChange={(e) => setCode(e.target.value)}
							required
							placeholder="쿠폰 코드"
						/>
						{errors.code && <div className="text-xs text-rose-500 mt-1">{errors.code}</div>}
					</div>
					<div>
						<label className="block font-medium mb-1">유저당 발급수</label>
						<input
							type="number"
							className="w-full px-3 py-2 border rounded"
							value={perUserLimit}
							onChange={(e) => setPerUserLimit(e.target.value)}
							required
						/>
						{errors.perUserLimit && <div className="text-xs text-rose-500 mt-1">{errors.perUserLimit}</div>}
					</div>
				</div>
				<div className="grid grid-cols-2 gap-4">
					<div>
						<label className="block font-medium mb-1">최소주문금액</label>
						<input
							type="number"
							min={0}
							className="w-full px-3 py-2 border rounded"
							value={minimumOrderAmount}
							onChange={(e) => setMinimumOrderAmount(e.target.value)}
							required
							placeholder="0 이상"
						/>
						{errors.minimumOrderAmount && <div className="text-xs text-rose-500 mt-1">{errors.minimumOrderAmount}</div>}
					</div>
					<div>
						<label className="block font-medium mb-1">상태</label>
						<select
							className="w-full px-3 py-2 border rounded"
							value={couponStatus}
							onChange={(e) => setCouponStatus(e.target.value as CouponStatus)}
						>
							<option value={CouponStatus.ACTIVE}>활성화</option>
							<option value={CouponStatus.EXPIRED}>만료</option>
							<option value={CouponStatus.USED}>사용됨</option>
						</select>
					</div>
				</div>
				<div>
					<div className="grid grid-cols-2 gap-4">
						<div>
							<label className="block font-medium mb-1">쿠폰 사용 시작일</label>
							<input
								type="date"
								className="w-full px-3 py-2 border rounded"
								value={startDate}
								onChange={(e) => setStartDate(e.target.value)}
								required
							/>
							{errors.startDate && <div className="text-xs text-rose-500 mt-1">{errors.startDate}</div>}
						</div>
						<div>
							<label className="block font-medium mb-1">쿠폰 사용 만료일</label>
							<input
								type="date"
								className="w-full px-3 py-2 border rounded"
								value={expiryDate}
								onChange={(e) => setExpiryDate(e.target.value)}
								required
							/>
							{errors.expiryDate && <div className="text-xs text-rose-500 mt-1">{errors.expiryDate}</div>}
						</div>
					</div>
				</div>

				{/* 하단 버튼 */}
				<div className="flex justify-end gap-2 pt-4">
					<button type="button" onClick={onClose} className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-4 py-2 rounded-lg transition">
						취소
					</button>
					<button type="submit" onClick={handleSubmit} className="bg-rose-400 hover:bg-rose-500 text-white px-4 py-2 rounded-lg transition">
						저장
					</button>
				</div>
			</form>
		</Modal>
	);
};

export default CouponModal;
