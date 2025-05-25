import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import authClient from "apis/auth";
import { commonClient } from "apis/common";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { toast } from "react-toastify";

const InfluencerEditor = () => {
	const { influencerId } = useParams();
	const isEdit = Boolean(influencerId);
	const navigate = useNavigate();

	const [profile, setProfile] = useState({
		influencerId: "",
		email: "",
		password: "",
		name: "",
		profileImageUrl: "",
		introduction: "",
		isActive: true,
		passwordResetRequired: true,
		referralCode: "",
	});

	const [newPassword, setNewPassword] = useState("");
	const [showPasswordModal, setShowPasswordModal] = useState(false);

	useEffect(() => {
		if (isEdit) {
			authClient
				.get(`/influencers/${influencerId}`)
				.then((res) => setProfile(res.data?.data))
				.catch((err) => {
					console.error(err);
					toast.error("인플루언서 정보를 불러오는데 실패했습니다.");
				});
		}
	}, [influencerId, isEdit]);

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setProfile({ ...profile, [name]: type === "checkbox" ? checked : value });
	};

	const uploadImage = async (file) => {
		try {
			const response = await commonClient.get(`/s3/generate-s3-url`, {
				params: {
					filename: file.name,
					filetype: file.type,
				},
			});

			if (response.status !== 200) {
				console.error("Failed to get signed URL.");
				return;
			}

			const { url } = response.data;
			const uploadResponse = await axios.put(url, file, {
				headers: {
					"Content-Type": file.type,
				},
			});

			if (uploadResponse.status === 200) {
				return url.split("?")[0];
			} else {
				console.error("Failed to upload image.");
			}
		} catch (error) {
			console.error("An error occurred during the image upload process:", error);
			toast.error("이미지 업로드에 실패했습니다.");
		}
	};

	const handleImageUpload = async (e) => {
		const file = e.target.files[0];
		if (file) {
			const uploadedUrl = await uploadImage(file);
			if (uploadedUrl) {
				setProfile({ ...profile, profileImageUrl: uploadedUrl });
			}
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			if (isEdit) {
				await authClient.put(`/influencers/${influencerId}`, profile);
				toast.success("인플루언서 정보가 수정되었습니다.");
			} else {
				await authClient.post("/influencers", profile);
				toast.success("인플루언서가 등록되었습니다.");
			}
			navigate("/influencer/list");
		} catch (err) {
			console.error(err);
			toast.error(isEdit ? "인플루언서 수정에 실패했습니다." : "인플루언서 등록에 실패했습니다.");
		}
	};

	const handleResetPassword = async () => {
		try {
			const response = await authClient.post(`/influencers/${influencerId}/reset-password`, {
				newPassword: newPassword || undefined,
			});
			toast.success(`비밀번호가 초기화되었습니다.\n새 비밀번호: ${response.data.data.password}`);
			setShowPasswordModal(false);
			setNewPassword("");
		} catch (err) {
			console.error(err);
			toast.error("비밀번호 초기화에 실패했습니다.");
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEdit ? "인플루언서 정보 수정" : "인플루언서 등록"}</PageTitle>
				<form onSubmit={handleSubmit} className="mt-6 space-y-6">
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

					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">소개</label>
						<textarea
							name="introduction"
							value={profile.introduction}
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-32"
						/>
					</div>

					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">프로필 이미지</label>
						{profile.profileImageUrl && (
							<div className="mt-2">
								<img src={profile.profileImageUrl} alt="Profile" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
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

					<div className="space-y-4">
						<label className="flex items-center space-x-2">
							<input
								type="checkbox"
								name="isActive"
								checked={profile.isActive}
								onChange={handleChange}
								className="rounded border-gray-300 text-rose-600 focus:ring-rose-500"
							/>
							<span className="text-sm font-medium text-gray-700">활성화 상태</span>
						</label>

						{isEdit && (
							<div className="flex items-center space-x-2">
								<input
									type="checkbox"
									name="passwordResetRequired"
									checked={profile.passwordResetRequired}
									disabled
									className="rounded border-gray-300 text-gray-400 bg-gray-100 cursor-not-allowed"
								/>
								<span className="text-sm font-medium text-gray-500">비밀번호 재설정 필요</span>
							</div>
						)}
					</div>

					{isEdit && (
						<div className="pt-4">
							<button
								type="button"
								onClick={() => setShowPasswordModal(true)}
								className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
							>
								비밀번호 초기화
							</button>
						</div>
					)}

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate("/influencer/list")}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEdit ? "수정" : "등록"}
						</button>
					</div>
				</form>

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
											setNewPassword("");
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
