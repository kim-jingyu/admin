import authClient from "apis/auth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import Card from "components/Card";
import PageTitle from "components/Title/Page";

const SellerShippingEditor = () => {
	const [shippingPolicy, setShippingPolicy] = useState({
		minimumOrderAmount: 0,
		shippingFee: 0,
		freeShippingThreshold: 0,
		estimatedDeliveryTime: "",
		returnPeriod: 7,
		returnConditions: "",
	});
	const [hasPolicy, setHasPolicy] = useState<boolean | null>(null); // 정책 존재 여부
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();
	const { sellerId } = useParams();

	useEffect(() => {
		authClient
			.get(`/shipping-policies/${sellerId}`)
			.then((res) => {
				const policy = res.data?.data?.item;
				if (policy) {
					setShippingPolicy({
						minimumOrderAmount: policy.minimumOrderAmount || 0,
						shippingFee: policy.shippingFee || 0,
						freeShippingThreshold: policy.freeShippingThreshold || 0,
						estimatedDeliveryTime: policy.estimatedDeliveryTime || "",
						returnPeriod: policy.returnPeriod || 7,
						returnConditions: policy.returnConditions || "",
					});
					setHasPolicy(true);
				} else {
					setHasPolicy(false); // 정책이 없는 경우
				}
				setLoading(false);
			})
			.catch((err) => {
				console.error(err);
				setHasPolicy(false); // 에러 시 정책 없음으로 간주
				setLoading(false);
			});
	}, []);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setShippingPolicy((prev) => ({
			...prev,
			[name]:
				name === "minimumOrderAmount" || name === "shippingFee" || name === "freeShippingThreshold" || name === "returnPeriod"
					? Number(value)
					: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			if (hasPolicy) {
				// 기존 정책이 있으면 PATCH로 업데이트
				await authClient.patch(`/shipping-policies/${sellerId}`, shippingPolicy);
				toast.success("배송 정보가 성공적으로 업데이트되었습니다.");
			} else {
				// 정책이 없으면 POST로 생성
				await authClient.post(`/shipping-policies/${sellerId}`, shippingPolicy);
				toast.success("배송 정보가 성공적으로 생성되었습니다.");
				setHasPolicy(true); // 생성 후 상태 업데이트
			}
			navigate(`/seller/${sellerId}/profile`);
		} catch (err) {
			console.error(err);
			toast.error(hasPolicy ? "배송 정보 업데이트에 실패했습니다." : "배송 정보 생성에 실패했습니다.");
		}
	};

	if (loading) return <div className="text-center mt-10 text-lg">Loading...</div>;

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{hasPolicy ? "배송 정보 수정" : "배송 정보 설정"}</PageTitle>
				<form onSubmit={handleSubmit} className="mt-6 space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">최소 주문 금액(엔)</label>
							<input
								type="number"
								name="minimumOrderAmount"
								value={Math.trunc(shippingPolicy.minimumOrderAmount)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">배송비(엔)</label>
							<input
								type="number"
								name="shippingFee"
								value={Math.trunc(shippingPolicy.shippingFee)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">무료 배송 기준(엔)</label>
							<input
								type="number"
								name="freeShippingThreshold"
								value={Math.trunc(shippingPolicy.freeShippingThreshold)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">예상 배송 기간</label>
							<input
								type="text"
								name="estimatedDeliveryTime"
								value={shippingPolicy.estimatedDeliveryTime}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								placeholder="예: 3-5일"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">반품 가능 기간 (일)</label>
							<input
								type="number"
								name="returnPeriod"
								value={Math.trunc(shippingPolicy.returnPeriod)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">반품 조건</label>
							<textarea
								name="returnConditions"
								value={shippingPolicy.returnConditions}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								rows={3}
								placeholder="예: 미개봉 상품에 한함"
							/>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(`/seller/${sellerId}/profile`)}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{hasPolicy ? "저장" : "생성"}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default SellerShippingEditor;
