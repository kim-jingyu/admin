import authClient from "apis/auth";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatCurrency } from "utils/strUtil"; // 통화 포맷팅 유틸리티 가정
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import Button from "components/Form/Button";

const SellerProfile = () => {
	const [profile, setProfile] = useState<any>(null); // any 대신 타입 정의 추천
	const navigate = useNavigate();
	const { sellerId } = useParams();

	useEffect(() => {
		if (!sellerId) return;
		authClient
			.get(`/sellers/${sellerId}/store`)
			.then((res) => setProfile(res.data?.data))
			.catch((err) => console.error(err));
	}, []);

	if (!profile) return <div className="text-center mt-10 text-lg">Loading...</div>;

	return (
		<Card>
			<div className="p-6">
				<div className="flex justify-between items-center mb-6">
					<PageTitle>판매자 정보</PageTitle>
					<div className="flex space-x-3">
						<Button variant="outline" onButtonClicked={() => navigate("/seller/profile/editor")}>
							기본 정보 수정
						</Button>
						<Button variant="outline" onButtonClicked={() => navigate("/seller/profile/shipping-editor")}>
							배송 정보 수정
						</Button>
					</div>
				</div>

				<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
					{/* 기본 정보 섹션 */}
					<Card>
						<div className="p-6">
							<h2 className="text-xl font-semibold text-gray-700 mb-4">기본 정보</h2>
							<div className="space-y-4">
								<div className="grid grid-cols-1 gap-4">
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">상호명</label>
										<div className="text-gray-800">{profile.name}</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">사업자 등록번호</label>
										<div className="text-gray-800">{profile.businessLicense || "미등록"}</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">설명</label>
										<div className="text-gray-800 whitespace-pre-line">{profile.description || "설명 없음"}</div>
									</div>
								</div>
							</div>
						</div>
					</Card>

					{/* 이미지 섹션 */}
					<Card>
						<div className="p-6">
							<h2 className="text-xl font-semibold text-gray-700 mb-4">이미지</h2>
							<div className="grid grid-cols-1 gap-6">
								<div className="space-y-2">
									<label className="block text-sm font-medium text-gray-600">로고</label>
									{profile.logoUrl ? (
										<img src={profile.logoUrl} alt="Logo" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
									) : (
										<div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">로고 없음</div>
									)}
								</div>
								<div className="space-y-2">
									<label className="block text-sm font-medium text-gray-600">대표 이미지</label>
									{profile.imageUrl ? (
										<img src={profile.imageUrl} alt="Image" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
									) : (
										<div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">이미지 없음</div>
									)}
								</div>
							</div>
						</div>
					</Card>
				</div>

				{/* 배송 정보 섹션 */}
				<Card paddingClassNames="mt-6">
					<div className="p-6">
						<h2 className="text-xl font-semibold text-gray-700 mb-4">배송 정보</h2>
						{profile.shippingPolicy ? (
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div className="space-y-4">
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">최소 주문 금액</label>
										<div className="text-gray-800">{formatCurrency(profile.shippingPolicy.minimumOrderAmount)} 원</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">배송비</label>
										<div className="text-gray-800">{formatCurrency(profile.shippingPolicy.shippingFee)} 원</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">무료 배송 기준</label>
										<div className="text-gray-800">{formatCurrency(profile.shippingPolicy.freeShippingThreshold)} 원 이상</div>
									</div>
								</div>
								<div className="space-y-4">
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">예상 배송 기간</label>
										<div className="text-gray-800">{profile.shippingPolicy.estimatedDeliveryTime || "미설정"}</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">반품 가능 기간</label>
										<div className="text-gray-800">{profile.shippingPolicy.returnPeriod || 7} 일</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">반품 조건</label>
										<div className="text-gray-800 whitespace-pre-line">{profile.shippingPolicy.returnConditions || "미설정"}</div>
									</div>
								</div>
							</div>
						) : (
							<div className="text-center py-8 text-gray-500 bg-gray-50 rounded-lg">배송 정보가 설정되지 않았습니다.</div>
						)}
					</div>
				</Card>
			</div>
		</Card>
	);
};

export default SellerProfile;
