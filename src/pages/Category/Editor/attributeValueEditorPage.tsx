import authClient from 'apis/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import React, { useEffect, useState } from 'react';
import { useLocation, useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { AxiosError } from 'axios';

interface AttributeValue {
	id: number;
	value: string;
	attributeTypeId: number;
	attributeCategoryId: number;
	sortOrder: number;
	translations: { locale: string; value: string }[];
}

const INITIAL_ATTRIBUTE_VALUE_STATE = {
	id: 0,
	value: '',
	attributeTypeId: 0,
	attributeCategoryId: 0,
	sortOrder: 1,
	translations: [{ locale: 'ja', value: '' }],
};

const AttributeValueEditorPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const location = useLocation();
	const isEditMode = !!id;
	const [attributeValue, setAttributeValue] = useState<AttributeValue>(INITIAL_ATTRIBUTE_VALUE_STATE);
	const [attributeTypes, setAttributeTypes] = useState<any[]>([]);
	const [attributeCategories, setAttributeCategories] = useState<any[]>([]);

	// 이전 페이지의 쿼리 파라미터를 보존하기 위한 함수
	const getReturnPath = () => {
		// state에서 이전 페이지 정보가 있는지 확인
		const fromState = location.state?.from;
		if (fromState) {
			return fromState;
		}

		// Referrer에서 쿼리 파라미터 추출
		const referrer = document.referrer;
		if (referrer && referrer.includes('/attribute-value-list')) {
			try {
				const url = new URL(referrer);
				const searchParams = url.search;
				return `${URI.ATTRIBUTE_VALUE_LIST}${searchParams}`;
			} catch (e) {
				console.error('Failed to parse referrer URL:', e);
			}
		}

		return URI.ATTRIBUTE_VALUE_LIST;
	};

	const handleNavigateBack = () => {
		const returnPath = getReturnPath();
		navigate(returnPath);
	};

	const fetchData = async () => {
		try {
			const [typeResponse, categoryResponse] = await Promise.all([
				authClient.get('/attributes/types'),
				authClient.get('/attributes/categories'),
			]);

			setAttributeTypes(typeResponse.data.data.items || []);
			setAttributeCategories(categoryResponse.data.data.items || []);

			if (isEditMode) {
				const valueResponse = await authClient.get(`/attributes/values/${id}`);
				const data = valueResponse.data.data;
				setAttributeValue({
					id: data.id,
					value: data.value,
					attributeTypeId: data.attributeType?.id || 0,
					attributeCategoryId: data.attributeCategory?.attributeCategoryId || 0,
					sortOrder: data.sortOrder || 1,
					translations: data.translations?.map((t: any) => ({
						locale: t.locale,
						value: t.value,
					})) || [{ locale: 'ja', value: '' }],
				});
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response.data.data || e.message);
			}
		}
	};

	useEffect(() => void fetchData(), [id, isEditMode]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setAttributeValue({
			...attributeValue,
			[name]: name === 'id' || name === 'sortOrder' ? parseInt(value) : value,
		});
	};

	const handleTranslationChange = (index: number, field: string, value: string) => {
		const updatedTranslations = [...attributeValue.translations];
		updatedTranslations[index] = { ...updatedTranslations[index], [field]: value, locale: 'ja' };
		setAttributeValue({ ...attributeValue, translations: updatedTranslations });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!attributeValue.attributeTypeId || attributeValue.attributeTypeId === 0) {
			toast.error('속성 유형을 선택해주세요.');
			return;
		}
		if (!attributeValue.value) {
			toast.error('값을 입력해주세요.');
			return;
		}

		const payload = {
			...attributeValue,
			value: attributeValue.value.trim(),
			attributeTypeId: Number(attributeValue.attributeTypeId),
			attributeCategoryId: Number(attributeValue.attributeCategoryId),
			sortOrder: Number(attributeValue.sortOrder),
			translations: attributeValue.translations
				.map((t) => ({
					...t,
					value: t.value.trim(),
				}))
				.filter((t) => t.value),
		};

		try {
			if (isEditMode) {
				await authClient.put(`/attributes/values/${id}`, payload);
				toast.success('속성 값이 수정되었습니다.');
			} else {
				await authClient.post(`/attributes/values`, payload);
				toast.success('속성 값이 생성되었습니다.');
			}
			handleNavigateBack();
		} catch (err) {
			if (err instanceof AxiosError) {
				console.error(err);
				toast.error(err.response.data.message);
			}
		}
	};

	const handleDelete = async () => {
		if (!isEditMode) return;

		const ok = window.confirm('정말로 이 속성 값을 삭제하시겠습니까?\n연관된 상품의 정보도 함께 삭제되며, 삭제 후 절대 복구할 수 없습니다.');
		if (!ok) return;

		try {
			await authClient.delete(`/attributes/values/${id}`);
			toast.success('속성 값이 삭제되었습니다.');
			handleNavigateBack();
		} catch (err) {
			console.error(err);
			toast.error('속성 값 삭제 실패');
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '속성 값 수정' : '속성 값 생성'}</PageTitle>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">값</label>
							<input
								type="text"
								name="value"
								value={attributeValue.value}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">일본어 번역</label>
							<input
								type="text"
								value={attributeValue.translations[0]?.value || ''}
								onChange={(e) => handleTranslationChange(0, 'value', e.target.value)}
								placeholder="일본어 값"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">속성 유형</label>
							<select
								name="attributeTypeId"
								value={attributeValue.attributeTypeId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							>
								<option value={0}>속성 유형 선택</option>
								{attributeTypes.map((type: any) => (
									<option
										key={type.id}
										value={parseInt(type.id)}
									>
										{type.name}
									</option>
								))}
							</select>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">속성 카테고리</label>
							<select
								name="attributeCategoryId"
								value={attributeValue.attributeCategoryId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							>
								<option value={0}>속성 카테고리 선택</option>
								{attributeCategories.map((category: any) => (
									<option
										key={category.attributeCategoryId}
										value={parseInt(category.attributeCategoryId)}
									>
										{category.name}
									</option>
								))}
							</select>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">정렬 순서</label>
							<input
								type="number"
								name="sortOrder"
								value={attributeValue.sortOrder}
								onChange={handleChange}
								min="1"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						{isEditMode && (
							<button
								type="button"
								onClick={handleDelete}
								className="px-4 py-2 text-sm font-medium text-white bg-red-600 border border-transparent rounded-md shadow-sm hover:bg-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-red-500"
							>
								삭제
							</button>
						)}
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

export default AttributeValueEditorPage;
