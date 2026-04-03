import authClient from 'apis/axios/auth';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Checkbox from 'components/Form/Checkbox';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../../constants/constant';
import { getImageUrl } from '../../../utils/image.util';

const CategoryEditor = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();
	const isEditMode = !!categoryId;

	const [category, setCategory] = useState({
		name: '',
		imageUrl: '',
		measurementImageUrl: '',
		isOpen: true,
		parentId: '0',
	});

	const [categories, setCategories] = useState([]); // 모든 카테고리 목록

	useEffect(() => {
		if (isEditMode) {
			authClient
				.get(`/categories/${categoryId}`)
				.then((res) => {
					const data = res.data.data;
					setCategory({
						name: data.name,
						imageUrl: data.imageUrl,
						measurementImageUrl: data.measurementImageUrl,
						isOpen: data.isOpen,
						parentId: data.parent?.categoryId || 0,
					});
				})
				.catch((err) => {
					console.error(err);
					toast.error('카테고리 정보를 불러오는데 실패했습니다.');
				});
		}

		authClient
			.get('/categories/root')
			.then((res) => setCategories(res.data.data.items))
			.catch((err) => {
				console.error(err);
				toast.error('카테고리 목록을 불러오는데 실패했습니다.');
			});
	}, [categoryId, isEditMode]);

	const handleChange = (e) => {
		if (e.target.type === 'checkbox') {
			setCategory({ ...category, [e.target.name]: e.target.checked });
		} else {
			setCategory({ ...category, [e.target.name]: e.target.value });
		}
	};

	const uploadImage = async (file) => {
		try {
			return (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'category'))[0];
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

		const url = await uploadImage(file);
		if (!url) return;

		setCategory({ ...category, imageUrl: url });
	};

	const handleMeasurementImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		const uploadedUrl = await uploadImage(file);
		if (!uploadedUrl) return;

		setCategory({ ...category, measurementImageUrl: uploadedUrl });
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		const submitData = { ...category, parentId: parseInt(category.parentId) };

		if (!submitData.imageUrl) {
			delete submitData.imageUrl;
		}
		if (!submitData.measurementImageUrl) {
			delete submitData.measurementImageUrl;
		}

		const request = isEditMode ? authClient.put(`/categories/${categoryId}`, submitData) : authClient.post(`/categories`, submitData);

		request
			.then(() => {
				toast.success(isEditMode ? '카테고리 수정 완료' : '카테고리 등록 완료');
				navigate('/category/list');
			})
			.catch((err) => {
				console.error(err);
				toast.error(
					isEditMode ? `카테고리 수정 실패. ${err?.response?.data?.message}` : `카테고리 등록 실패. ${err?.response?.data?.message}`,
				);
			});
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '카테고리 수정' : '카테고리 등록'}</PageTitle>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">이름</label>
							<input
								type="text"
								name="name"
								value={category.name}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상위 카테고리</label>
							<select
								name="parentId"
								value={category.parentId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							>
								<option value={0}>최상위 카테고리</option>
								{categories.map((cat) => (
									<option
										key={cat.categoryId}
										value={cat.categoryId}
									>
										{cat.name}
									</option>
								))}
							</select>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">공개여부</label>
							<div className="flex items-center">
								<Checkbox
									checked={category.isOpen}
									onChange={(checked) => setCategory({ ...category, isOpen: checked })}
								/>
								<span className="ml-2 text-sm text-gray-600">{category.isOpen ? '공개' : '비공개'}</span>
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">카테고리 이미지</label>
							{category.imageUrl && (
								<div className="mt-2">
									<img
										src={getImageUrl(category.imageUrl)}
										alt="Category"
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
									file:bg-blue-50 file:text-blue-700
									hover:file:bg-blue-100"
								/>
							</div>
						</div>

						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">치수 가이드 이미지</label>
							{category.measurementImageUrl && (
								<div className="mt-2">
									<img
										src={getImageUrl(category.measurementImageUrl)}
										alt="Category"
										className="w-32 h-32 object-cover rounded-lg shadow-sm"
									/>
								</div>
							)}
							<div className="mt-2">
								<input
									type="file"
									accept="image/*"
									onChange={handleMeasurementImageUpload}
									className="block w-full text-sm text-gray-500
									file:mr-4 file:py-2 file:px-4
									file:rounded-md file:border-0
									file:text-sm file:font-semibold
									file:bg-blue-50 file:text-blue-700
									hover:file:bg-blue-100"
								/>
							</div>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate('/category/list')}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							{isEditMode ? '수정' : '등록'}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default CategoryEditor;
