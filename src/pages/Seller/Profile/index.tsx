import authClient from "apis/auth";
import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { formatCurrency } from "utils/strUtil"; // 통화 포맷팅 유틸리티 가정
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import Button from "components/Form/Button";
import { ShippingType } from "../../../share/enum/shipping-type.enum";

const SellerProfile = () => {
	const [profile, setProfile] = useState<any>(null); // any 대신 타입 정의 추천
	const navigate = useNavigate();
	const { sellerId } = useParams();

    const shippingTypeLabels: Record<ShippingType, string> = {
        [ShippingType.TRACXLOGIS_39F]: "39F 배송대행 (트랙스로지스)",
        [ShippingType.TRACXLOGIS_SELLER]: "판매자 직접 배송 (트랙스로지스)",
        [ShippingType.SHIPNERGY_SELLER]: "판매자 직접 배송 (쉽너지)",
        [ShippingType.ETC]: "기타",
    };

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
						<Button variant="outline" onButtonClicked={() => navigate(`/seller/${sellerId}/profile/editor`)}>
							기본 정보 수정
						</Button>
						<Button variant="outline" onButtonClicked={() => navigate(`/seller/${sellerId}/profile/shipping-editor`)}>
							배송 정보 수정
						</Button>
					</div>
				</div>
				{/* 상세 정보 + 이미지 */}
				<Card paddingClassNames="mb-6">
					<div className="p-6">
						<h2 className="text-xl font-semibold text-gray-700 mb-4">판매자 상세 정보</h2>
						<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
							{/* 텍스트 정보 */}
							<div className="space-y-3">
								<div>
									<span className="font-medium text-gray-600">상호명: </span>
									<span className={profile.name ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.name || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업자 등록번호: </span>
									<span
										className={
											profile.businessNumber || profile.businessLicense ? " px-2 py-1 rounded  text-black" : "text-gray-400"
										}
									>
										{profile.businessNumber || profile.businessLicense || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">대표자명: </span>
									<span className={profile.representativeName ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.representativeName || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업장 주소: </span>
									<span className={profile.businessAddress ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.businessAddress || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업장 전화번호: </span>
									<span className={profile.businessPhone ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.businessPhone || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">이메일: </span>
									<span className={profile.email ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.email || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">상태: </span>
									<span className={profile.status ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.status || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">활성화: </span>
									<span className={typeof profile.isActive === "boolean" ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.isActive ? "활성" : "비활성"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">은행명: </span>
									<span className={profile.bankName ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.bankName || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">계좌번호: </span>
									<span className={profile.bankAccount ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.bankAccount || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">예금주: </span>
									<span className={profile.bankHolder ? " px-2 py-1 rounded  text-black" : "text-gray-400"}>
										{profile.bankHolder || "없음"}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">설명: </span>
									<div className={profile.description ? " px-2 py-1 rounded  text-black whitespace-pre-line" : "text-gray-400"}>
										{profile.description || "없음"}
									</div>
								</div>
							</div>
							{/* 이미지 정보 */}
							<div className="space-y-6">
								<div>
									<label className="block text-sm font-medium text-gray-600 mb-1">로고</label>
									{profile.logoUrl ? (
										<img src={profile.logoUrl} alt="Logo" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
									) : (
										<div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
											로고 없음
										</div>
									)}
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-600 mb-1">대표 이미지</label>
									{profile.imageUrl ? (
										<img src={profile.imageUrl} alt="대표 이미지" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
									) : (
										<div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
											이미지 없음
										</div>
									)}
								</div>
							</div>
						</div>
					</div>
				</Card>
				{/* 배송 정보 */}
				<Card paddingClassNames="mt-6">
					<div className="p-6">
						<h2 className="text-xl font-semibold text-gray-700 mb-4">배송 정보</h2>
						{profile.shippingPolicy ? (
							<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
								<div className="space-y-4">
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-600">영어 상호명</label>
                                        <div className="text-gray-800">{profile.shippingPolicy?.sellerName ?? '없음'}</div>
                                    </div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">최소 주문 금액(엔)</label>
										<div className="text-gray-800">{formatCurrency(profile.shippingPolicy.minimumOrderAmount)} 엔</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">배송비(엔)</label>
										<div className="text-gray-800">{formatCurrency(profile.shippingPolicy.shippingFee)} 엔</div>
									</div>
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">무료 배송 기준(엔)</label>
										<div className="text-gray-800">{profile.shippingPolicy.freeShippingThreshold ? `${formatCurrency(profile.shippingPolicy.freeShippingThreshold)}엔 이상` : '무료배송 없음'}</div>
									</div>
                                    <div className="space-y-2">
                                        <label className="block text-sm font-medium text-gray-600">배송 유형</label>
                                        <div className="text-gray-800">
                                            {shippingTypeLabels[profile.shippingPolicy.shippingType as ShippingType]}
                                        </div>
                                    </div>
                                </div>
								<div className="space-y-4">
									<div className="space-y-2">
										<label className="block text-sm font-medium text-gray-600">예상 배송 기간</label>
										<div className="text-gray-800">{profile.shippingPolicy.estimatedDeliveryTime || 10} 일</div>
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
