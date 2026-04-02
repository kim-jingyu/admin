import authClient from 'apis/axios/auth';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import Button from 'components/Form/Button';
import ShippingPolicy from 'components/ShippingPolicy/ShippingPolicy';
import { getImageUrl } from '../../../utils/image.util';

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
						<Button
							variant="outline"
							onButtonClicked={() => navigate(`/seller/${sellerId}/profile/editor`)}
						>
							기본 정보 수정
						</Button>
						<Button
							variant="outline"
							onButtonClicked={() => navigate(`/seller/${sellerId}/profile/shipping-editor`)}
						>
							다음달 배송 정책 수정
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
									<span className={profile.name ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.name || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업자 등록번호: </span>
									<span
										className={
											profile.businessNumber || profile.businessLicense ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'
										}
									>
										{profile.businessNumber || profile.businessLicense || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">대표자명: </span>
									<span className={profile.representativeName ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.representativeName || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업장 주소: </span>
									<span className={profile.businessAddress ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.businessAddress || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">사업장 전화번호: </span>
									<span className={profile.businessPhone ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.businessPhone || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">이메일: </span>
									<span className={profile.email ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.email || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">상태: </span>
									<span className={profile.status ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.status || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">활성화: </span>
									<span className={typeof profile.isActive === 'boolean' ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.isActive ? '활성' : '비활성'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">은행명: </span>
									<span className={profile.bankName ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.bankName || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">계좌번호: </span>
									<span className={profile.bankAccount ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.bankAccount || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">예금주: </span>
									<span className={profile.bankHolder ? ' px-2 py-1 rounded  text-black' : 'text-gray-400'}>
										{profile.bankHolder || '없음'}
									</span>
								</div>
								<div>
									<span className="font-medium text-gray-600">설명: </span>
									<div className={profile.description ? ' px-2 py-1 rounded  text-black whitespace-pre-line' : 'text-gray-400'}>
										{profile.description || '없음'}
									</div>
								</div>
							</div>
							{/* 이미지 정보 */}
							<div className="space-y-6">
								<div>
									<label className="block text-sm font-medium text-gray-600 mb-1">로고</label>
									{profile.logoUrl ? (
										<img
											src={getImageUrl(profile.logoUrl)}
											alt="Logo"
											className="w-32 h-32 object-cover rounded-lg shadow-sm"
										/>
									) : (
										<div className="w-32 h-32 flex items-center justify-center bg-gray-100 rounded-lg text-gray-500">
											로고 없음
										</div>
									)}
								</div>
								<div>
									<label className="block text-sm font-medium text-gray-600 mb-1">대표 이미지</label>
									{profile.imageUrl ? (
										<img
											src={getImageUrl(profile.imageUrl)}
											alt="대표 이미지"
											className="w-32 h-32 object-cover rounded-lg shadow-sm"
										/>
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

				<ShippingPolicy
					title="이번달 배송 정책 (수정 불가)"
					policy={profile.activeShippingPolicy}
				/>

				<ShippingPolicy
					title="다음달 배송 정책 (수정 가능)"
					policy={profile.shippingPolicy}
				/>
			</div>
		</Card>
	);
};

export default SellerProfile;
