import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Card from '../../components/Card';
import authClient from '../../apis/auth';
import { AxiosError, HttpStatusCode } from 'axios';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';
import { getImageUrl } from '../../utils/image.util';

enum ActiveStatus {
	ACTIVE = 'ACTIVE',
	INACTIVE = 'INACTIVE',
}

enum PopUpBannerType {
	PRODUCT_DETAIL = 'PRODUCT_DETAIL',
	HOME = 'HOME',
}

interface BannerFormState {
	imageUrl: string;
	title: string;
	description: string;
	buttonText: string;
	buttonLink: string;
	displayOrder: number;
	activeStatus: ActiveStatus;
	startDate: string;
	endDate: string;
	type: PopUpBannerType;
}

const PopUpBannerEditorPage = () => {
	const navigate = useNavigate();
	const { popUpBannerId } = useParams();
	const isEditMode = Boolean(popUpBannerId);

	const [formState, setFormState] = useState<BannerFormState>({
		imageUrl: '',
		title: '',
		description: '',
		buttonText: '',
		buttonLink: '',
		displayOrder: 0,
		activeStatus: ActiveStatus.ACTIVE,
		startDate: '',
		endDate: '',
		type: PopUpBannerType.HOME,
	});

	const fetchBanner = useCallback(async () => {
		try {
			const response = await authClient.get(`/pop-up-banners/${popUpBannerId}`);
			const data = response.data.data;

			setFormState({
				...data,
			});
		} catch (e) {
			handleError(e);
		}
	}, [popUpBannerId]);

	useEffect(() => {
		if (isEditMode && popUpBannerId) {
			void fetchBanner();
		}
	}, [isEditMode, popUpBannerId, fetchBanner]);

	const updateBanner = async () => {
		try {
			const response = await authClient.patch(`/pop-up-banners/${popUpBannerId}`, formState);
			if (response.status === HttpStatusCode.Ok) {
				toast.success('팝업 배너 수정에 성공했습니다.');
				navigate(-1);
			}
		} catch (e) {
			handleError(e);
		}
	};

	const createBanner = async () => {
		try {
			const response = await authClient.post('/pop-up-banners', formState);
			if (response.status === HttpStatusCode.Created) {
				toast.success('팝업 배너 등록에 성공했습니다.');
				navigate(-1);
			}
		} catch (e) {
			handleError(e);
		}
	};

	const handleError = (e: unknown) => {
		if (e instanceof AxiosError) {
			console.error(e.stack);
			toast.error(e.message);
		}
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormState((prev) => ({
			...prev,
			[name]: name === 'displayOrder' ? Number(value) : value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (isEditMode) {
			await updateBanner();
		} else {
			await createBanner();
		}
	};

	const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'banner'))[0];
			if (uploadedUrl) {
				setFormState((prevBanner) => ({ ...prevBanner, imageUrl: uploadedUrl }));
			}
		} catch (error) {
			console.error('이미지 업로드 실패:', error);
		}
	};

	return (
		<Card>
			<div className="p-6">
				<h2 className="text-xl font-bold mb-6">{isEditMode ? '팝업 배너 수정' : '팝업 배너 등록'}</h2>

				<form
					onSubmit={handleSubmit}
					className="space-y-6"
				>
					{/* 1. 기본 정보 섹션 */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 노출 순서 */}
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">노출 순서 (Display Order)</label>
							<input
								type="number"
								name="displayOrder"
								value={formState.displayOrder}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div className="flex flex-col gap-2">
							<label
								htmlFor="startDate"
								className="text-sm font-semibold text-gray-700"
							>
								팝업 노출 시작일 <span className="text-red-500">*</span>
							</label>
							<input
								type="datetime-local"
								id="startDate"
								name="startDate"
								step="1"
								value={formState.startDate}
								onChange={handleChange}
								required
								className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						<div className="flex flex-col gap-2">
							<label
								htmlFor="endDate"
								className="text-sm font-semibold text-gray-700"
							>
								팝업 노출 종료일 <span className="text-red-500">*</span>
							</label>
							<input
								type="datetime-local"
								id="endDate"
								name="endDate"
								step="1"
								value={formState.endDate}
								onChange={handleChange}
								required
								className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>
					</div>

					{/* 2. 이미지 섹션 */}
					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
							<label className="block text-gray-700 font-semibold">배너 이미지</label>
							<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 1200*628</span>
						</div>
						{formState.imageUrl && (
							// 업로드 결과는 "path(/uploads/...)" 형태일 가능성이 높고,
							// API 응답은 full URL일 수도 있어 방어적으로 처리합니다.
							// - path: CDN_URL을 붙여서 렌더
							// - http(s): 그대로 렌더
							<img
								src={
									formState.imageUrl?.startsWith('http')
										? formState.imageUrl
										: getImageUrl(formState.imageUrl) || ''
								}
								alt="배너 이미지"
								className="w-32 h-32 object-cover rounded mt-2"
							/>
						)}
						<input
							type="file"
							accept="image/*"
							onChange={handleImageUpload}
							className="w-full border-gray-300 rounded-lg shadow-sm mt-2"
						/>
					</div>

					{/* 3. 텍스트 정보 섹션 */}
					<div className="space-y-4">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">제목 (Title)</label>
							<input
								type="text"
								name="title"
								value={formState.title}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">설명 (Description)</label>
							<textarea
								name="description"
								value={formState.description}
								onChange={handleChange}
								rows={3}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
					</div>

					{/* 4. 버튼 및 상태 섹션 */}
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">버튼 텍스트</label>
							<input
								type="text"
								name="buttonText"
								value={formState.buttonText}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">버튼 링크</label>
							<input
								type="text"
								name="buttonLink"
								value={formState.buttonLink}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							/>
						</div>

						{/* 활성 상태 */}
						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">활성 상태</label>
							<select
								name="activeStatus"
								value={formState.activeStatus}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value={ActiveStatus.ACTIVE}>활성 (ACTIVE)</option>
								<option value={ActiveStatus.INACTIVE}>비활성 (INACTIVE)</option>
							</select>
						</div>

						<div>
							<label className="block text-sm font-medium text-gray-700 mb-1">배너 타입</label>
							<select
								name="type"
								value={formState.type}
								onChange={handleChange}
								className="w-full border rounded px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500"
							>
								<option value={PopUpBannerType.HOME}>홈페이지</option>
								<option value={PopUpBannerType.PRODUCT_DETAIL}>상품 상세 페이지</option>
							</select>
						</div>
					</div>

					{/* 5. 하단 버튼 액션 */}
					<div className="flex justify-end space-x-2 pt-4 border-t">
						<button
							type="button"
							onClick={() => navigate(-1)}
							className="px-4 py-2 border rounded text-gray-600 hover:bg-gray-100 transition"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700 transition"
						>
							{isEditMode ? '수정' : '등록'}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default PopUpBannerEditorPage;
