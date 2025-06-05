import React, { useState, useEffect } from "react";
import { useNavigate, useParams } from "react-router-dom";
import axios from "axios";
import authClient from "apis/auth";
import { commonClient } from "apis/common";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { toast } from "react-toastify";
import { URI } from "common/path";

const EditSellerProfile = () => {
	const [profile, setProfile] = useState({
		name: "",
		businessLicense: "",
		description: "",
		logoUrl: "",
		imageUrl: "",
		businessNumber: "",
		representativeName: "",
		businessAddress: "",
		businessPhone: "",
		email: "",
		bankName: "",
		bankAccount: "",
		bankHolder: "",
		status: "ACTIVE",
		isActive: true,
	});
	const navigate = useNavigate();
	const { sellerId } = useParams();
	const isEditMode = !!sellerId;

	useEffect(() => {
		if (!isEditMode) return;

		authClient
			.get(`/sellers/${sellerId}/store`)
			.then((res) => {
				const { products, shippingPolicy, ...rest } = res.data.data;
				console.log(rest);
				setProfile(rest);
			})

			.catch((err) => console.error(err));
	}, [isEditMode, sellerId]);

	const handleChange = (e) => {
		setProfile({ ...profile, [e.target.name]: e.target.value });
	};

	const uploadImage = async (file) => {
		try {
			const response = await commonClient.get(`/s3/generate-s3-url`, {
				params: {
					filename: file.name,
					filetype: file.type,
					filepath: "seller",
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
		}
	};

	const validateProfile = (profile) => {
		if (!profile.name || profile.name.trim() === "") {
			toast.warn("상호명을 입력해 주세요.");
			return false;
		}
		if (!profile.businessNumber || profile.businessNumber.trim() === "") {
			toast.warn("사업장 등록번호를 입력해 주세요.");
			return false;
		}
		if (!profile.representativeName || profile.representativeName.trim() === "") {
			toast.warn("대표자명을 입력해 주세요.");
			return false;
		}
		if (!profile.businessAddress || profile.businessAddress.trim() === "") {
			toast.warn("사업장 주소를 입력해 주세요.");
			return false;
		}
		if (!profile.businessPhone || profile.businessPhone.trim() === "") {
			toast.warn("사업장 전화번호를 입력해 주세요.");
			return false;
		}
		if (!profile.email || profile.email.trim() === "") {
			toast.warn("이메일을 입력해 주세요.");
			return false;
		}
		if (!profile.bankName || profile.bankName.trim() === "") {
			toast.warn("은행명을 입력해 주세요.");
			return false;
		}

		if (!profile.status || profile.status.trim() === "") {
			toast.warn("상태를 선택해 주세요.");
			return false;
		}
		if (!profile.bankAccount || profile.bankAccount.trim() === "") {
			toast.warn("계좌번호를 입력해 주세요.");
			return false;
		}
		if (!profile.bankHolder || profile.bankHolder.trim() === "") {
			toast.warn("예금주를 입력해 주세요.");
			return false;
		}
		if (!profile.description || profile.description.trim() === "") {
			toast.warn("설명을 입력해 주세요.");
			return false;
		}
		return true;
	};

	const handleImageUpload = async (e, fieldName) => {
		const file = e.target.files[0];
		if (file) {
			const uploadedUrl = await uploadImage(file);
			if (uploadedUrl) {
				setProfile({ ...profile, [fieldName]: uploadedUrl });
			}
		}
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (!validateProfile(profile)) return;
		const apiCall = isEditMode ? authClient.put(`/sellers/${sellerId}`, profile) : authClient.post(`/sellers`, profile);

		apiCall
			.then(() => {
				toast.success(isEditMode ? "판매자 정보가 수정되었습니다." : "판매자가 등록되었습니다.");
				navigate(URI.SELLER_LIST);
			})
			.catch((err) => toast.warn(isEditMode ? "판매자 정보 수정 실패했습니다." : "판매자 등록 실패했습니다."));
	};

	const handleCompleteInspect = () => {
		if (!validateProfile(profile)) return;
		authClient
			.patch(`/sellers/${sellerId}`, { status: "ACTIVE" })
			.then(() => {
				toast.success("검수가 완료되었습니다.");
				navigate(URI.SELLER_LIST);
			})
			.catch((err) => {
				console.error(err);
				toast.error("검수 완료 처리 중 오류가 발생했습니다.");
			});
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? "판매자 정보 수정" : "판매자 등록"}</PageTitle>
				<form onSubmit={handleSubmit} className="mt-6 space-y-6">
					{/* 2단 그리드: 기본 정보 */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 상호명 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상호명</label>
							<input
								type="text"
								name="name"
								value={profile.name}
								placeholder="없음"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>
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
								<option value="ACTIVE">ACTIVE</option>
								<option value="REJECTED">REJECTED</option>
								<option value="PENDING">PENDING</option>
								<option value="BLIND">BLIND</option>
							</select>
						</div>
						{/* 활성화 토글 (예쁜 박스) */}
						<div className="flex items-center mt-6">
							<div className="flex items-center rounded-lg bg-gray-50 px-4 py-3 shadow-inner">
								<label htmlFor="isActive" className="block text-sm font-medium text-gray-700 mr-3">
									활성화
								</label>
								<button
									type="button"
									onClick={() => setProfile({ ...profile, isActive: !profile.isActive })}
									className={`relative inline-flex h-6 w-11 items-center rounded-full transition-colors focus:outline-none ${
										profile.isActive ? "bg-rose-600" : "bg-gray-300"
									}`}
									tabIndex={0}
									aria-pressed={profile.isActive}
								>
									<span
										className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
											profile.isActive ? "translate-x-6" : "translate-x-1"
										}`}
									/>
								</button>
								<span className="ml-3 text-sm font-medium text-gray-700">{profile.isActive ? "활성" : "비활성"}</span>
							</div>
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
							placeholder="없음"
							onChange={handleChange}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-32"
						/>
					</div>
					{/* 이미지 업로드 (맨 아래) */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">로고</label>
							{profile.logoUrl && (
								<div className="mt-2">
									<img src={profile.logoUrl} alt="Logo" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
								</div>
							)}
							<div className="mt-2">
								<input
									type="file"
									accept="image/*"
									onChange={(e) => handleImageUpload(e, "logoUrl")}
									className="block w-full text-sm text-gray-500
								file:mr-4 file:py-2 file:px-4
								file:rounded-md file:border-0
								file:text-sm file:font-semibold
								file:bg-rose-50 file:text-rose-700
								hover:file:bg-rose-100"
								/>
							</div>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">대표 이미지</label>
							{profile.imageUrl && (
								<div className="mt-2">
									<img src={profile.imageUrl} alt="Image" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
								</div>
							)}
							<div className="mt-2">
								<input
									type="file"
									accept="image/*"
									onChange={(e) => handleImageUpload(e, "imageUrl")}
									className="block w-full text-sm text-gray-500
								file:mr-4 file:py-2 file:px-4
								file:rounded-md file:border-0
								file:text-sm file:font-semibold
								file:bg-rose-50 file:text-rose-700
								hover:file:bg-rose-100"
								/>
							</div>
						</div>
					</div>
					{/* 버튼 */}
					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate("/seller/list")}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEditMode ? "저장" : "생성"}
						</button>
						{isEditMode && profile.status !== "ACTIVE" && (
							<button
								type="button"
								onClick={() => handleCompleteInspect()}
								className="px-4 py-2 text-sm font-medium text-white bg-green-600 border border-transparent rounded-md shadow-sm hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-green-500"
							>
								검수 완료
							</button>
						)}
					</div>
				</form>
			</div>
		</Card>
	);
};

export default EditSellerProfile;
