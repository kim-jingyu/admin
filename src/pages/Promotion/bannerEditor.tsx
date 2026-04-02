import authClient from 'apis/axios/auth';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';
import { toDatetimeLocalValue } from '../../components/utils/date';
import { getImageUrl } from '../../utils/image.util';

const BannerEditorPage = () => {
	const { bannerId } = useParams();
	const navigate = useNavigate();

	const [banner, setBanner] = useState({
		title: '',
		description: '',
		imageUrl: '',
		buttonText: '',
		buttonLink: '',
		isActive: true,
		startDate: '',
		endDate: '',
	});

	useEffect(() => {
		console.log(bannerId);
		if (bannerId) {
			authClient
				.get(`/banners/${bannerId}`)
				.then((res) => {
					const data = res.data.data;
					setBanner({
						...data,
						startDate: data.startDate ? toDatetimeLocalValue(data.startDate) : '',
						endDate: data.endDate ? toDatetimeLocalValue(data.endDate) : '',
					});
				})
				.catch((err) => console.error('배너 불러오기 실패:', err));
		}
	}, [bannerId]);

	const handleChange = (e) => {
		const { name, value, type, checked } = e.target;
		setBanner((prevBanner) => ({
			...prevBanner,
			[name]: type === 'checkbox' ? checked : value,
		}));
	};

	const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'banner'))[0];
			if (uploadedUrl) {
				setBanner((prevBanner) => ({ ...prevBanner, imageUrl: uploadedUrl }));
			}
		} catch (error) {
			console.error('이미지 업로드 실패:', error);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		const trimOrUndef = (v: string) => (v.trim() !== '' ? v.trim() : undefined);
		try {
			await authClient.put(`/banners/${bannerId}`, {
				title: banner.title.trim(),
				description: banner.description.trim(),
				imageUrl: trimOrUndef(banner.imageUrl ?? ''),
				buttonText: trimOrUndef(banner.buttonText ?? ''),
				buttonLink: trimOrUndef(banner.buttonLink ?? ''),
				isActive: banner.isActive,
				startDate: banner.startDate ? new Date(banner.startDate).toISOString() : null,
				endDate: banner.endDate ? new Date(banner.endDate).toISOString() : null,
			});
			alert('배너가 성공적으로 수정되었습니다!');
			navigate('/promotion/banner');
		} catch (error) {
			console.error('배너 업데이트 실패:', error);
		}
	};

	return (
		<div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
			<h1 className="text-2xl font-bold text-gray-800 mb-6">배너 수정</h1>
			<form
				onSubmit={handleSubmit}
				className="space-y-4"
			>
				<div>
					<label className="block text-gray-700 font-semibold">제목</label>
					<input
						type="text"
						name="title"
						value={banner.title}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">설명</label>
					<textarea
						name="description"
						value={banner.description}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				<div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
						<label className="block text-gray-700 font-semibold">버튼 텍스트</label>
						<span className="text-xs text-pink-500 font-bold">버튼 생성시 기입</span>
					</div>
					<input
						type="text"
						name="buttonText"
						value={banner.buttonText}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">버튼 링크</label>
					<input
						type="text"
						name="buttonLink"
						value={banner.buttonLink}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				<div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
						<label className="block text-gray-700 font-semibold">배너 이미지</label>
						<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 1200*628</span>
					</div>
					{banner.imageUrl && (
						<img
							src={getImageUrl(banner.imageUrl)}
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
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div className="flex flex-col gap-2">
						<label
							htmlFor="banner-edit-startDate"
							className="text-gray-700 font-semibold"
						>
							배너 노출 시작일 <span className="font-normal text-gray-500 text-sm">(비우면 제한 없음)</span>
						</label>
						<input
							type="datetime-local"
							id="banner-edit-startDate"
							name="startDate"
							step={1}
							value={banner.startDate}
							onChange={handleChange}
							className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 focus:ring focus:ring-blue-300 focus:border-blue-500"
						/>
					</div>
					<div className="flex flex-col gap-2">
						<label
							htmlFor="banner-edit-endDate"
							className="text-gray-700 font-semibold"
						>
							배너 노출 종료일 <span className="font-normal text-gray-500 text-sm">(비우면 제한 없음)</span>
						</label>
						<input
							type="datetime-local"
							id="banner-edit-endDate"
							name="endDate"
							step={1}
							value={banner.endDate}
							onChange={handleChange}
							className="w-full border-gray-300 rounded-lg shadow-sm px-3 py-2 focus:ring focus:ring-blue-300 focus:border-blue-500"
						/>
					</div>
				</div>
				<div className="flex items-center">
					<input
						type="checkbox"
						name="isActive"
						checked={banner.isActive}
						onChange={handleChange}
						className="mr-2 h-5 w-5 text-blue-600 focus:ring focus:ring-blue-300"
					/>
					<label className="text-gray-700 font-semibold">활성화 여부</label>
				</div>
				<button
					type="submit"
					className="mt-6 bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition"
				>
					변경 사항 저장
				</button>
			</form>
		</div>
	);
};

export default BannerEditorPage;
