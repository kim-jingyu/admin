import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Card from '../../components/Card';
import authClient from '../../apis/axios/auth';
import { AxiosError, HttpStatusCode } from 'axios';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';
import { getImageUrl } from '../../utils/image.util';
import { toDatetimeLocalValue } from '../../components/utils/date';

enum ActiveStatus {
	ACTIVE = 'ACTIVE',
	INACTIVE = 'INACTIVE',
}

enum PopUpBannerType {
	PRODUCT_DETAIL = 'PRODUCT_DETAIL',
	HOME = 'HOME',
}

interface BannerFormState {
	pcImageUrl: string;
	mobileImageUrl?: string | null;
	title: string;
	description: string;
	buttonText: string;
	buttonLink: string;
	activeStatus: ActiveStatus;
	startDate: string;
	endDate?: string | null;
	type: PopUpBannerType;
}

const PopUpBannerEditorPage = () => {
	const navigate = useNavigate();
	const { popUpBannerId } = useParams();
	const isEditMode = Boolean(popUpBannerId);

	const [formState, setFormState] = useState<BannerFormState>({
		pcImageUrl: '',
		mobileImageUrl: null,
		title: '',
		description: '',
		buttonText: '',
		buttonLink: '',
		activeStatus: ActiveStatus.ACTIVE,
		startDate: '',
		endDate: null,
		type: PopUpBannerType.HOME,
	});

	const fetchBanner = useCallback(async () => {
		try {
			const response = await authClient.get(`/pop-up-banners/${popUpBannerId}`);
			const data = response.data.data;

			setFormState({
				pcImageUrl: data.imageUrl.pc,
				mobileImageUrl: data.imageUrl.mobile,
				title: data.title ?? '',
				description: data.description ?? '',
				buttonText: data.button.text,
				buttonLink: data.button.link,
				activeStatus: data.activeStatus,
				// input(datetime-local)에 넣기 위해 ISO -> 로컬 value로 변환
				startDate: data.startDate ? toDatetimeLocalValue(data.startDate) : toDatetimeLocalValue(new Date().toISOString()),
				endDate: data.endDate ? toDatetimeLocalValue(data.endDate) : null,
				type: data.type,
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
			// startDate는 절대 null로 보내지 않도록 ISO로 변환
			const payload = {
				...formState,
				startDate: new Date(formState.startDate).toISOString(),
				endDate: formState.endDate ? new Date(formState.endDate).toISOString() : null,
			};
			const response = await authClient.patch(`/pop-up-banners/${popUpBannerId}`, payload);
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
			// startDate는 절대 null로 보내지 않도록 ISO로 변환
			const payload = {
				...formState,
				startDate: new Date(formState.startDate).toISOString(),
				endDate: formState.endDate ? new Date(formState.endDate).toISOString() : null,
			};
			const response = await authClient.post('/pop-up-banners', payload);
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
			[name]: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!formState.startDate?.trim()) {
			toast.error('팝업 노출 시작일은 필수입니다.');
			return;
		}
		if (Number.isNaN(new Date(formState.startDate).getTime())) {
			toast.error('팝업 노출 시작일 형식이 올바르지 않습니다.');
			return;
		}
		if (isEditMode) {
			await updateBanner();
		} else {
			await createBanner();
		}
	};

	const handlePCImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'banner'))[0];
			if (uploadedUrl) {
				setFormState((prevBanner) => ({ ...prevBanner, pcImageUrl: uploadedUrl }));
			}
		} catch (error) {
			console.error('이미지 업로드 실패:', error);
		}
	};

	const handleMobileImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'banner'))[0];
			if (uploadedUrl) {
				setFormState((prevBanner) => ({ ...prevBanner, mobileImageUrl: uploadedUrl }));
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
								팝업 노출 종료일 <span className="text-black-500">(옵션)</span>
							</label>
							<input
								type="datetime-local"
								id="endDate"
								name="endDate"
								step="1"
								value={formState.endDate}
								onChange={handleChange}
								className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>
					</div>

					{/* 2-1. PC 이미지 섹션 */}
					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
							<label className="block text-gray-700 font-semibold">PC 배너 이미지</label>
							<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 1200*628</span>
						</div>
						{formState.pcImageUrl && (
							<img
								//uploads반환시 getImageUrl로 렌더링
								src={formState.pcImageUrl?.startsWith('http') ? formState.pcImageUrl : getImageUrl(formState.pcImageUrl) || ''}
								alt="PC 배너 이미지"
								className="w-32 h-32 object-cover rounded mt-2"
							/>
						)}
						<input
							type="file"
							accept="image/*"
							onChange={handlePCImageUpload}
							className="w-full border-gray-300 rounded-lg shadow-sm mt-2"
						/>
					</div>

					{/* 2-2. 모바일 이미지 섹션 */}
					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
							<label className="block text-gray-700 font-semibold">모바일 배너 이미지</label>
							<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 800*418</span>
						</div>
						{formState.mobileImageUrl && (
							<img
								//uploads반환시 getImageUrl로 렌더링
								src={
									formState.mobileImageUrl?.startsWith('http')
										? formState.mobileImageUrl
										: getImageUrl(formState.mobileImageUrl) || ''
								}
								alt="모바일 배너 이미지"
								className="w-32 h-32 object-cover rounded mt-2"
							/>
						)}
						<input
							type="file"
							accept="image/*"
							onChange={handleMobileImageUpload}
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
