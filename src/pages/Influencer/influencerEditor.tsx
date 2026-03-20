import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import axios, { AxiosError } from 'axios';
import authClient from 'apis/auth';
import { commonClient } from 'apis/common';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import { URI } from 'common/path';
import { fileSizeCheck } from '../../components/utils/fileUpload';
import { getImagePath, getImageUrl } from '../../utils/image.util';

const InfluencerEditor = () => {
	const { influencerId } = useParams();
	const isEdit = Boolean(influencerId);
	const navigate = useNavigate();

	const [profile, setProfile] = useState({
		influencerId: '',
		email: '',
		password: '',
		name: '',
		profileImageUrl: '',
		introduction: '',
		isActive: true,
		passwordResetRequired: true,
		referralCode: '',
	});

	const [newPassword, setNewPassword] = useState('');
	const [showPasswordModal, setShowPasswordModal] = useState(false);

	useEffect(() => {
		if (isEdit) {
			authClient
				.get(`/influencers/${influencerId}`)
				.then((res) => setProfile(res.data?.data))
				.catch((err) => {
					console.error(err);
					toast.error('인플루언서 정보를 불러오는데 실패했습니다.');
				});
		}
	}, [influencerId, isEdit]);

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setProfile({ ...profile, [name]: type === 'checkbox' ? checked : value });
	};

	const uploadImage = async (file) => {
		try {
			const filename = file.name.replace(/\.[^/.]+$/, '');
			const response = await commonClient.get(`/s3/generate-s3-url`, {
				params: {
					filename,
					filetype: file.type,
					filepath: 'influencer',
				},
			});

			if (response.status !== 200) {
				console.error('Failed to get signed URL.');
				return;
			}

			const { uploadUrl, url } = response.data;
			if (!uploadUrl) {
				return getImagePath(url);
			}
			const uploadResponse = await axios.put(uploadUrl, file, {
				headers: {
					'Content-Type': file.type,
				},
			});

			if (uploadResponse.status === 200) {
				const imageUrl = getImagePath(url.split('?')[0]);
				console.log('imageUrl', imageUrl);
				return imageUrl;
			} else {
				console.error('Failed to upload image.');
			}
		} catch (error) {
			console.error('An error occurred during the image upload process:', error);
			toast.error('이미지 업로드에 실패했습니다.');
		}
	};

	const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		const uploadedUrl = await uploadImage(file);
		if (!uploadedUrl) return;

		setProfile({ ...profile, profileImageUrl: uploadedUrl });
	};

	const validateProfile = () => {
		if (!profile.influencerId) {
			toast.warn('인플루언서 ID를 입력해 주세요.');
			return false;
		}
		if (!profile.email) {
			toast.warn('이메일을 입력해 주세요.');
			return false;
		}
		if (!isEdit && !profile.password) {
			toast.warn('비밀번호를 입력해 주세요.');
			return false;
		}
		if (!profile.name) {
			toast.warn('이름을 입력해 주세요.');
			return false;
		}
		if (!profile.introduction) {
			toast.warn('소개를 입력해 주세요.');
			return false;
		}
		return true;
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		if (!validateProfile()) return;

		try {
			if (isEdit) {
				await authClient.put(`/influencers/${influencerId}`, profile);
				toast.success('인플루언서 정보가 수정되었습니다.');
			} else {
				await authClient.post('/influencers', profile);
				toast.success('인플루언서가 등록되었습니다.');
			}
			navigate(URI.INFLUENCER_LIST);
		} catch (err) {
			if (err instanceof AxiosError) {
				console.error(err);
				toast.error(isEdit ? '인플루언서 수정에 실패했습니다.' : err?.response?.data?.message || '인플루언서 등록에 실패했습니다.');
			}
		}
	};

	const handleResetPassword = async () => {
		try {
			const response = await authClient.post(`/influencers/${influencerId}/reset-password`, {
				newPassword: newPassword || undefined,
			});
			toast.success(`비밀번호가 초기화되었습니다.\n새 비밀번호: ${response.data.data.password}`);
			setShowPasswordModal(false);
			setNewPassword('');
		} catch (err) {
			console.error(err);
			toast.error('비밀번호 초기화에 실패했습니다.');
		}
	};

	const sentence = `인플루언서ID 와 추천 코드는 중복되지 않게 작성해주세요.`;

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEdit ? '인플루언서 정보 수정' : '인플루언서 등록'}</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{sentence}</p>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					{/* 2단 그리드: 기본 정보 */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 인플루언서 ID */}
						{!isEdit ? (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">인플루언서 ID</label>
								<input
									type="text"
									name="influencerId"
									value={profile.influencerId}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						) : (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">인플루언서 ID</label>
								<input
									type="text"
									value={profile.influencerId}
									disabled
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm bg-gray-100 text-gray-600 cursor-not-allowed"
								/>
							</div>
						)}

						{/* 이메일 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">이메일</label>
							<input
								type="email"
								name="email"
								value={profile.email}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>

						{/* 비밀번호 (등록 시에만) */}
						{!isEdit && (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">비밀번호</label>
								<input
									type="password"
									name="password"
									value={profile.password}
									onChange={handleChange}
									required
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						)}

						{/* 이름 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">이름</label>
							<input
								type="text"
								name="name"
								value={profile.name}
								onChange={handleChange}
								required
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>

						{/* 추천 코드 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">추천 코드</label>
							<input
								type="text"
								name="referralCode"
								value={profile.referralCode}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>

						{/* 활성화 토글 (예쁜 박스) */}
						<div className="flex items-center mt-6">
							<div className="flex items-center rounded-lg bg-gray-50 px-4 py-3 shadow-inner">
								<label
									htmlFor="isActive"
									className="block text-sm font-medium text-gray-700 mr-3"
								>
									활성화
								</label>
								<button
									type="button"
									onClick={() => setProfile({ ...profile, isActive: !profile.isActive })}
									className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
										profile.isActive ? 'bg-rose-600' : 'bg-gray-300'
									}`}
									tabIndex={0}
									aria-pressed={profile.isActive}
								>
									<span
										className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
											profile.isActive ? 'translate-x-6' : 'translate-x-1'
										}`}
									/>
								</button>
								<span className="ml-3 text-sm font-medium text-gray-700">{profile.isActive ? '활성' : '비활성'}</span>
							</div>
						</div>
					</div>

					{/* 소개 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">소개</label>
						<textarea
							name="introduction"
							value={profile.introduction}
							onChange={handleChange}
							required
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-32"
						/>
					</div>

					{/* 프로필 이미지 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">프로필 이미지</label>
						{profile.profileImageUrl && (
							<div className="mt-2">
								<img
									src={getImageUrl(profile.profileImageUrl)}
									alt="Profile"
									className="w-32 h-32 object-cover rounded-lg shadow-sm"
								/>
							</div>
						)}
						<div className="mt-2">
							<input
								type="file"
								accept="image/*"
								onChange={handleImageUpload}
								className="block w-full text-sm text-gray-500
									file:mr-4 file:py-2 file:px-4
									file:rounded-md file:border-0
									file:text-sm file:font-semibold
									file:bg-rose-50 file:text-rose-700
									hover:file:bg-rose-100"
							/>
						</div>
					</div>

					{/* 버튼 */}
					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(URI.INFLUENCER_LIST)}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						{isEdit && (
							<button
								type="button"
								onClick={() => setShowPasswordModal(true)}
								className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
							>
								비밀번호 초기화
							</button>
						)}
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEdit ? '수정' : '등록'}
						</button>
					</div>
				</form>

				{/* 비밀번호 초기화 모달 */}
				{showPasswordModal && (
					<div className="fixed inset-0 bg-gray-500 bg-opacity-75 flex items-center justify-center">
						<div className="bg-white rounded-lg p-6 max-w-md w-full">
							<h3 className="text-lg font-medium text-gray-900 mb-4">비밀번호 초기화</h3>
							<div className="space-y-4">
								<div>
									<label className="block text-sm font-medium text-gray-700">새 비밀번호 (선택사항)</label>
									<input
										type="password"
										value={newPassword}
										onChange={(e) => setNewPassword(e.target.value)}
										className="mt-1 w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
										placeholder="입력하지 않으면 자동 생성됩니다"
									/>
								</div>
								<div className="flex justify-end space-x-3">
									<button
										type="button"
										onClick={() => {
											setShowPasswordModal(false);
											setNewPassword('');
										}}
										className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
									>
										취소
									</button>
									<button
										type="button"
										onClick={handleResetPassword}
										className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
									>
										초기화
									</button>
								</div>
							</div>
						</div>
					</div>
				)}
			</div>
		</Card>
	);
};

export default InfluencerEditor;
