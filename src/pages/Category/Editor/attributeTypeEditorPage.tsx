import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import Checkbox from 'components/Form/Checkbox';
import PageTitle from 'components/Title/Page';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

const AttributeTypeEditorPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const isEditMode = !!id;

	const [attributeType, setAttributeType] = useState({
		name: '',
		// description: "",
		categoryId: 0,
		isOption: false,
		isRequired: false,
		translations: [{ locale: 'ja', name: '' }],
	});

	const [categories, setCategories] = useState([]);

	useEffect(() => {
		if (isEditMode) {
			authClient
				.get(`/attributes/types/${id}`)
				.then((res) => {
					const data = res.data.data;
					setAttributeType({
						name: data.name,
						// description: data.description || "",
						categoryId: data.category?.categoryId || 0,
						isOption: data.isOption,
						isRequired: data.is_required,
						translations: data.translations?.map((t: any) => ({ locale: t.locale, name: t.name })) || [{ locale: 'ja', name: '' }],
					});
				})
				.catch((err) => {
					console.error(err);
					toast.error('속성 유형 데이터를 불러오는 데 실패했습니다.');
				});
		}

		authClient
			.get('/categories')
			.then((res) => setCategories(res.data.items || res.data.data.items))
			.catch((err) => console.error(err));
	}, [id, isEditMode]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value, type } = e.target;
		if (type === 'checkbox') {
			setAttributeType({ ...attributeType, [name]: (e.target as HTMLInputElement).checked });
		} else {
			setAttributeType({
				...attributeType,
				[name]: name === 'categoryId' ? parseInt(value) : value,
			});
		}
	};

	const handleTranslationChange = (index: number, field: string, value: string) => {
		const updatedTranslations = [...attributeType.translations];
		updatedTranslations[index] = { ...updatedTranslations[index], [field]: value, locale: 'ja' };
		setAttributeType({ ...attributeType, translations: updatedTranslations });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const trimmedName = attributeType.name.trim();
		const trimmedTranslations = attributeType.translations.map((t) => ({
			locale: t.locale,
			name: t.name.trim(),
		}));

		const payload = {
			...attributeType,
			name: trimmedName,
			categoryId: attributeType.categoryId === 0 ? null : attributeType.categoryId,
			translations: trimmedTranslations,
		};

		try {
			if (isEditMode) {
				await authClient.put(`/attributes/types/${id}`, payload);
				toast.success('속성 유형이 수정되었습니다.');
			} else {
				await authClient.post(`/attributes/types`, payload);
				toast.success('속성 유형이 생성되었습니다.');
			}
			navigate(URI.ATTRIBUTE_TYPE_LIST);
		} catch (err) {
			console.error(err);
			toast.error(isEditMode ? '속성 유형 수정 실패' : '속성 유형 생성 실패');
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '속성 유형 수정' : '속성 유형 생성'}</PageTitle>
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
								value={attributeType.name}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">일본어 번역</label>
							<input
								type="text"
								value={attributeType.translations[0]?.name || ''}
								onChange={(e) => handleTranslationChange(0, 'name', e.target.value)}
								placeholder="일본어 이름"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
						{/* <div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">설명</label>
							<input
								type="text"
								name="description"
								value={attributeType.description}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div> */}
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">카테고리</label>
							<select
								name="categoryId"
								value={attributeType.categoryId}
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

					<div className="space-y-2">
						{/* <label className="block text-sm font-medium text-gray-700">필수 여부</label>
						<div className="flex items-center">
							<Checkbox checked={attributeType.isRequired} onChange={(checked) => setAttributeType({ ...attributeType, isRequired: checked })} />
							<span className="ml-2 text-sm text-gray-600">{attributeType.isRequired ? "필수" : "선택"}</span>
						</div> */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">옵션 여부</label>
							<div className="flex items-center">
								<Checkbox
									checked={attributeType.isOption}
									onChange={(checked) => setAttributeType({ ...attributeType, isOption: checked })}
								/>
								<span className="ml-2 text-sm text-gray-600">{attributeType.isOption ? '옵션' : '일반 속성'}</span>
							</div>
						</div>
					</div>

					<div className="space-y-2"></div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(URI.ATTRIBUTE_TYPE_LIST)}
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

export default AttributeTypeEditorPage;
