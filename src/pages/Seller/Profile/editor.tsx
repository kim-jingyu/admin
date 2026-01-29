import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios from 'axios';
import authClient from 'apis/auth';
import { commonClient } from 'apis/common';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import { URI } from 'common/path';
import { ShapeImagePreview } from 'utils/components/shape-profile-preview';
import { fileSizeCheck } from 'utils/file';
import { SellerStatus } from '../../../share/enum/seller-status.enum';

interface Profile {
	name: string;
	nameEn: string;
	businessLicense: string;
	description: string;
	logoUrl: string;
	imageUrl: string;
	businessNumber: string;
	representativeName: string;
	businessAddress: string;
	businessPhone: string;
	email: string;
	bankName: string;
	bankAccount: string;
	bankHolder: string;
	status: SellerStatus;
	isActive: boolean;
}

const INITIAL_PROFILE = {
	name: '',
	nameEn: '',
	businessLicense: '',
	description: '',
	logoUrl: '',
	imageUrl: '',
	businessNumber: '',
	representativeName: '',
	businessAddress: '',
	businessPhone: '',
	email: '',
	bankName: '',
	bankAccount: '',
	bankHolder: '',
	status: SellerStatus.ACTIVE,
	isActive: true,
};

const EditSellerProfile = () => {
	const [profile, setProfile] = useState<Profile>(INITIAL_PROFILE);
	const navigate = useNavigate();
	const { sellerId } = useParams();
	const isEditMode = !!sellerId;

	useEffect(() => {
		if (!isEditMode) return;

		authClient
			.get(`/sellers/${sellerId}/store`)
			.then((res) => {
				const { products, shippingPolicy, managers, ...rest } = res.data.data;
				setProfile(rest);
			})

			.catch((err) => console.error(err));
	}, [isEditMode, sellerId]);

	const handleChange = (e) => {
		const { name, value } = e.target;
		setProfile({ ...profile, [name]: name === 'isActive' ? value === 'true' : value });
	};

	const uploadImage = async (file) => {
		try {
			const response = await commonClient.get(`/s3/generate-s3-url`, {
				params: {
					filename: file.name,
					filetype: file.type,
					filepath: 'seller',
				},
			});

			if (response.status !== 200) {
				console.error('Failed to get signed URL.');
				return;
			}

			const { url } = response.data;

			const uploadResponse = await axios.put(url, file, {
				headers: {
					'Content-Type': file.type,
				},
			});

			if (uploadResponse.status === 200) {
				return url.split('?')[0];
			} else {
				console.error('Failed to upload image.');
			}
		} catch (error) {
			console.error('An error occurred during the image upload process:', error);
		}
	};

	const validateProfile = (profile) => {
		if (!profile.name || profile.name.trim() === '') {
			toast.warn('상호명를 입력해 주세요.');
			return false;
		}
		if (!isEditMode && (!profile.nameEn || profile.nameEn.trim() === '')) {
			toast.warn('상호명(영어)를 입력해 주세요.');
			return false;
		}
		if (!profile.businessNumber || profile.businessNumber.trim() === '') {
			toast.warn('사업장 등록번호를 입력해 주세요.');
			return false;
		}
		if (!profile.representativeName || profile.representativeName.trim() === '') {
			toast.warn('대표자명을 입력해 주세요.');
			return false;
		}
		if (!profile.businessAddress || profile.businessAddress.trim() === '') {
			toast.warn('사업장 주소를 입력해 주세요.');
			return false;
		}
		if (!profile.businessPhone || profile.businessPhone.trim() === '') {
			toast.warn('사업장 전화번호를 입력해 주세요.');
			return false;
		}
		if (!profile.email || profile.email.trim() === '') {
			toast.warn('이메일을 입력해 주세요.');
			return false;
		}
		if (!profile.bankName || profile.bankName.trim() === '') {
			toast.warn('은행명을 입력해 주세요.');
			return false;
		}

		if (!profile.status || profile.status.trim() === '') {
			toast.warn('상태를 선택해 주세요.');
			return false;
		}
		if (!profile.bankAccount || profile.bankAccount.trim() === '') {
			toast.warn('계좌번호를 입력해 주세요.');
			return false;
		}
		if (!profile.bankHolder || profile.bankHolder.trim() === '') {
			toast.warn('예금주를 입력해 주세요.');
			return false;
		}
		if (!profile.description || profile.description.trim() === '') {
			toast.warn('설명을 입력해 주세요.');
			return false;
		}
		return true;
	};

	const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>, fieldName) => {
		const file = e.target.files[0];
		if (!file) return;

		const allowedExtensions = ['jpg', 'jpeg', 'png', 'gif'];
		const fileExtension = file.name.split('.').pop().toLowerCase();
		if (!allowedExtensions.includes(fileExtension)) {
			alert('이미지 파일(jpg, jpeg, png, gif)만 업로드 가능합니다.');
			return;
		}

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		const uploadedUrl = await uploadImage(file);
		if (uploadedUrl) {
			setProfile({ ...profile, [fieldName]: uploadedUrl });
		}
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!validateProfile(profile)) return;
		const apiCall = isEditMode ? authClient.put(`/sellers/${sellerId}`, profile) : authClient.post(`/sellers`, profile);

		apiCall
			.then(() => {
				toast.success(isEditMode ? '판매자 정보가 수정되었습니다.' : '판매자가 등록되었습니다.');
				navigate(URI.SELLER_LIST);
			})
			.catch((err) => toast.warn(isEditMode ? '판매자 정보 수정 실패했습니다.' : '판매자 등록 실패했습니다.'));
	};

	const handleCompleteInspect = () => {
		if (!validateProfile(profile)) return;
		authClient
			.patch(`/sellers/${sellerId}`, { status: 'ACTIVE' })
			.then(() => {
				toast.success('검수가 완료되었습니다.');
				navigate(URI.SELLER_LIST);
			})
			.catch((err) => {
				console.error(err);
				toast.error('검수 완료 처리 중 오류가 발생했습니다.');
			});
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '판매자 정보 수정' : '판매자 등록'}</PageTitle>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					{/* 2단 그리드: 기본 정보 */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 상호명 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상호명</label>
							<input
								type="text"
								name="name"
								value={profile.name}
								placeholder="파인애플 샤베트"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{!isEditMode && (
							<div className="space-y-2">
								<div className="flex items-center justify-start">
									<label className="text-sm font-medium text-gray-700">상호명(영어)</label>
									<span className="text-xs text-gray-500 ml-2">* 영어, 띄어쓰기 사용 가능</span>
								</div>
								<input
									type="text"
									name="nameEn"
									value={profile.nameEn}
									placeholder="Pineapple Sherbet"
									onChange={handleChange}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						)}
						{/* 사업자 등록번호 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">사업자 등록번호</label>
							<input
								type="text"
								name="businessNumber"
								value={profile.businessNumber}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{/* 대표자명 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">대표자명</label>
							<input
								type="text"
								name="representativeName"
								value={profile.representativeName}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{/* 사업장 주소 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">사업장 주소</label>
							<input
								type="text"
								name="businessAddress"
								value={profile.businessAddress}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{/* 사업장 전화번호 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">사업장 전화번호</label>
							<input
								type="tel"
								name="businessPhone"
								value={profile.businessPhone}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{/* 이메일 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">이메일</label>
							<input
								type="email"
								name="email"
								value={profile.email}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						{/* 상태 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상태</label>
							<select
								name="status"
								value={profile.status}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							>
								<option value="">없음</option>
								<option value="ACTIVE">활성화</option>
								<option value="INACTIVE">비활성화</option>
								<option value="REJECTED">승인거절</option>
								<option value="PENDING">승인대기</option>
								<option value="BLIND">숨김</option>
							</select>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">활성화 여부</label>
							<select
								name="isActive"
								value={String(profile.isActive)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							>
								<option value="true">활성화</option>
								<option value="false">비활성화</option>
							</select>
						</div>
					</div>

					{/* 은행 정보 (설명 위) */}
					<div className="grid grid-cols-1 md:grid-cols-3 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">은행명</label>
							<input
								type="text"
								name="bankName"
								value={profile.bankName}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">계좌번호</label>
							<input
								type="text"
								name="bankAccount"
								value={profile.bankAccount}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">예금주</label>
							<input
								type="text"
								name="bankHolder"
								value={profile.bankHolder}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
					</div>
					{/* 설명 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">설명</label>
						<textarea
							name="description"
							value={profile.description}
							placeholder="최대 200자입니다!"
							onChange={handleChange}
							maxLength={200}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-32"
						/>
						<div className="text-right text-xs text-gray-500">{profile.description.length}/200</div>
					</div>
					{/* 이미지 업로드 (맨 아래) */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">로고</label>
							<div className="mt-2">
								<ShapeImagePreview
									imageUrl={profile.logoUrl}
									onRemove={() => setProfile((prev) => ({ ...prev, logoUrl: '' }))}
								/>
							</div>

							<div className="mt-2">
								<input
									id="file-upload-logo"
									type="file"
									accept="image/*"
									style={{ display: 'none' }}
									onChange={(e) => handleImageUpload(e, 'logoUrl')}
								/>
								<label
									htmlFor="file-upload-logo"
									className="block w-28 text-sm text-rose-700 font-semibold
										px-4 py-2 rounded-md border-0 bg-rose-50
										hover:bg-rose-100 cursor-pointer transition text-center"
								>
									파일 선택
								</label>
							</div>
							<div className="text-xs text-pink-500 font-bold">
								<p>*원형이미지(중앙배치 권장)</p>
								<p>최소 320px*320px이상, 최대 사이즈 1080px X 1080px 권장</p>
								<p>(5MB 이하 권장 JPG, JPEG, PNG, GIF 양식 파일 등록)</p>
							</div>
						</div>

						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">대표 이미지</label>
							<div className="mt-2">
								<ShapeImagePreview
									imageUrl={profile.imageUrl}
									shape="square" // 또는 "rounded"
									onRemove={() => setProfile((prev) => ({ ...prev, imageUrl: '' }))}
									size="w-32 h-32"
									previewText="미리보기"
								/>
							</div>
							<div className="mt-2">
								<input
									id="file-upload-image"
									type="file"
									accept="image/*"
									style={{ display: 'none' }}
									onChange={(e) => handleImageUpload(e, 'imageUrl')}
								/>
								<label
									htmlFor="file-upload-image"
									className="block w-28 text-sm text-rose-700 font-semibold
										px-4 py-2 rounded-md border-0 bg-rose-50
										hover:bg-rose-100 cursor-pointer transition text-center"
								>
									파일 선택
								</label>
							</div>
							<div className="text-xs text-pink-500 font-bold">
								<p>*최대 사이즈 1080px X 1080px</p>
								<p>(5MB 이하 권장 JPG, JPEG, PNG, GIF 양식 파일 등록)</p>
							</div>
						</div>
					</div>
					{/* 버튼 */}
					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate('/seller/list')}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEditMode ? '저장' : '생성'}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default EditSellerProfile;
