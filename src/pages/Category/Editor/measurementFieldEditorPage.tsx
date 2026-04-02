import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';

const MeasurementFieldEditorPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const location = useLocation();
	const isEditMode = !!id;

	const [measurementField, setMeasurementField] = useState({
		name: '',
		categoryId: 0,
		translations: [{ locale: 'ja', name: '' }],
	});

	const [categories, setCategories] = useState([]);

	// 이전 페이지의 쿼리 파라미터를 보존하기 위한 함수
	const getReturnPath = () => {
		// state에서 이전 페이지 정보가 있는지 확인
		const fromState = location.state?.from;
		if (fromState) {
			return fromState;
		}

		// Referrer에서 쿼리 파라미터 추출
		const referrer = document.referrer;
		if (referrer && referrer.includes('/measurement-field-list')) {
			try {
				const url = new URL(referrer);
				const searchParams = url.search;
				return `${URI.MEASUREMENT_FIELD_LIST}${searchParams}`;
			} catch (e) {
				console.error('Failed to parse referrer URL:', e);
			}
		}

		return URI.MEASUREMENT_FIELD_LIST;
	};

	const handleNavigateBack = () => {
		const returnPath = getReturnPath();
		navigate(returnPath);
	};

	useEffect(() => {
		if (isEditMode) {
			authClient
				.get(`/measurements/fields/${id}`)
				.then((res) => {
					const data = res.data.data;
					setMeasurementField({
						name: data.name,
						categoryId: data.category?.categoryId || 0,
						translations: data.translations?.map((t: any) => ({ locale: t.locale, name: t.name })) || [{ locale: 'ja', name: '' }],
					});
				})
				.catch((err) => {
					console.error(err);
					toast.error('측정 필드 데이터를 불러오는 데 실패했습니다.');
				});
		}

		authClient
			.get(`/categories?limit=1000&page=1`)
			.then((res) => {
				const items = res.data.items || res.data.data.items || [];
				setCategories(items);
			})
			.catch((err) => {
				console.error(err);
				toast.error('카테고리 목록을 불러오는 데 실패했습니다.');
			});
	}, [id, isEditMode]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setMeasurementField({
			...measurementField,
			[name]: name === 'categoryId' ? parseInt(value) : value,
		});
	};

	const handleTranslationChange = (index: number, field: string, value: string) => {
		const updatedTranslations = [...measurementField.translations];
		updatedTranslations[index] = { ...updatedTranslations[index], [field]: value, locale: 'ja' };
		setMeasurementField({ ...measurementField, translations: updatedTranslations });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!measurementField.name) {
			toast.error('이름을 입력해주세요.');
			return;
		}

		const payload = {
			...measurementField,
			name: measurementField.name.trim(),
			categoryId: measurementField.categoryId,
			translations: measurementField.translations.map((t) => ({ ...t, name: t.name.trim(), locale: t.locale })).filter((t) => t.name !== ''),
		};

		try {
			if (isEditMode) {
				await authClient.put(`/measurements/fields/${id}`, payload);
				toast.success('측정 필드가 수정되었습니다.');
			} else {
				await authClient.post(`/measurements/fields`, payload);
				toast.success('측정 필드가 생성되었습니다.');
			}
			handleNavigateBack();
		} catch (err) {
			console.error(err);
			toast.error(isEditMode ? '측정 필드 수정 실패' : '측정 필드 생성 실패');
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '측정 필드 수정' : '측정 필드 생성'}</PageTitle>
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
								value={measurementField.name}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">일본어 번역</label>
							<input
								type="text"
								value={measurementField.translations[0]?.name || ''}
								onChange={(e) => handleTranslationChange(0, 'name', e.target.value)}
								placeholder="일본어 이름"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">카테고리</label>
							<select
								name="categoryId"
								value={measurementField.categoryId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							>
								<option value={0}>카테고리 없음</option>
								{categories.map((cat: any) => (
									<option
										key={cat.categoryId}
										value={cat.categoryId}
									>
										{cat.name}
									</option>
								))}
							</select>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={handleNavigateBack}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							저장
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default MeasurementFieldEditorPage;
