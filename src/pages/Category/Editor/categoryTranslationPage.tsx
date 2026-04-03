import authClient from 'apis/axios/auth';
import { DEFAULT_LOCALE } from 'common/constant';
import { URI } from 'common/path';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import _ from 'lodash';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ShortFieldViewer from 'share/Editor/shortFieldViewer';
import ShortWriteForm from 'share/Editor/shortWriteForm';
import { isEmptyOps } from 'utils/helper';
import { fileSizeCheck, uploadOptimizedImages } from '../../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../../constants/constant';
import { getImageUrl } from '../../../utils/image.util';

const CategoryTranslation = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();
	const [categoryInfo, setCategoryInfo] = useState(null);
	const [translatedInfo, setTranslatedInfo] = useState({
		name: '',
		measurementImageUrl: '',
	});
	const [isTranslationExists, setIsTranslationExists] = useState(false);

	useEffect(() => {
		if (_.isNil(categoryId) || _.isEmpty(categoryId)) {
			navigate(URI.CATEGORY_LIST);
		}
	}, []);

	useEffect(() => {
		fetchCategory();
		fetchCategoryTranslation();
	}, []);

	// ✅ 원본 카테고리 데이터 가져오기
	const fetchCategory = async () => {
		try {
			const response = await authClient.get(`/categories/${categoryId}`);
			setCategoryInfo(response.data.data);
		} catch (error) {
			console.error(error);
			toast.error('원본 카테고리 데이터를 불러오는 데 실패했습니다.');
		}
	};

	// ✅ 번역된 카테고리 데이터 가져오기
	const fetchCategoryTranslation = async () => {
		try {
			const response = await authClient.get(`/category-translations/${categoryId}/${DEFAULT_LOCALE}`);
			setTranslatedInfo({
				name: response.data.data.name || '',
				measurementImageUrl: response.data.data.measurementImageUrl || '',
			});
			setIsTranslationExists(true);
		} catch (error) {
			console.warn('번역 데이터가 존재하지 않습니다. 새로 생성해야 합니다.');
			setIsTranslationExists(false);
		}
	};

	const uploadImage = async (file) => {
		try {
			return (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'category'))[0];
		} catch (error) {
			console.error('이미지 업로드 중 오류가 발생했습니다:', error);
			toast.error('이미지 업로드에 실패했습니다.');
			return null;
		}
	};

	const handleMeasurementImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		const url = await uploadImage(file);
		if (!url) return;

		setTranslatedInfo((prev) => ({
			...prev,
			measurementImageUrl: url,
		}));
	};

	// ✅ 데이터 저장 (POST or PUT 자동 선택)
	const onSave = async () => {
		if (isEmptyOps(translatedInfo.name)) {
			toast.warn('모든 변수를 입력해주세요.');
			return false;
		}

		const data = {
			categoryId: parseInt(categoryId),
			locale: DEFAULT_LOCALE,
			name: translatedInfo.name,
			measurementImageUrl: translatedInfo.measurementImageUrl,
		};

		try {
			if (isTranslationExists) {
				await authClient.put(`/category-translations/${categoryId}/${DEFAULT_LOCALE}`, data);
				toast.success('번역 데이터가 성공적으로 업데이트되었습니다.');
			} else {
				await authClient.post(`/category-translations`, data);
				toast.success('번역 데이터가 성공적으로 생성되었습니다.');
				setIsTranslationExists(true);
			}
			return true;
		} catch (error) {
			console.error(error);
			toast.error('변경사항 저장에 실패했습니다.');
			return false;
		}
	};

	// ✅ 폼 데이터 변경 감지 → `translatedInfo` 상태 업데이트
	const onFormDataChanged = (data) => {
		setTranslatedInfo((prev) => ({
			...prev,
			...data,
		}));
	};

	return (
		<>
			<Card>
				<div className="p-2 flex flex-col space-y-2">
					<div className="grid lg:grid-cols-2">
						{/* 원본 카테고리 정보 */}
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본 카테고리</div>
								<Card>
									<div className="p-2">
										<ShortFieldViewer
											field="name"
											value={categoryInfo?.name}
											withPapago={true}
										/>
										{categoryInfo?.measurementImageUrl && (
											<div className="mt-4">
												<div className="text-sm font-medium text-gray-700 mb-2">치수 가이드 이미지</div>
												<img
													src={getImageUrl(categoryInfo.measurementImageUrl)}
													alt="Measurement Guide"
													className="w-64 h-64 object-cover rounded-lg shadow-sm"
												/>
											</div>
										)}
									</div>
								</Card>
							</div>
						</div>

						{/* 번역본 */}
						<div className="p-2">
							<div>
								<div className="text-xl font-bold">번역본</div>
								<Card>
									<div className="p-2">
										<ShortWriteForm
											field="name"
											value={translatedInfo.name}
											placeholder={categoryInfo?.name}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
										<div className="mt-4">
											<div className="text-sm font-medium text-gray-700 mb-2">치수 가이드 이미지</div>
											{translatedInfo.measurementImageUrl && (
												<div className="mb-2">
													<img
														src={getImageUrl(translatedInfo.measurementImageUrl)}
														alt="Measurement Guide"
														className="w-64 h-64 object-cover rounded-lg shadow-sm"
													/>
												</div>
											)}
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
								</Card>
							</div>
						</div>
					</div>

					{/* 버튼 영역 */}
					<div className="flex justify-end space-x-2">
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
						<Button onButtonClicked={onSave}>저장</Button>
					</div>
				</div>
			</Card>
		</>
	);
};

export default CategoryTranslation;
