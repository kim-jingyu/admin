import React, { FormEvent, useEffect, useState } from 'react';
import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import { useNavigate, useParams } from 'react-router-dom';
import { AxiosError, HttpStatusCode } from 'axios';
import { toast } from 'react-toastify';
import authClient from '../../../apis/auth';
import { MinusCircleIcon } from '@heroicons/react/24/outline';

interface AttributeValueItem {
	id: number;
	value: string;
}

export const AttributeCategoryEditorPage = () => {
	const { attributeCategoryId } = useParams();
	const navigate = useNavigate();
	const isEditMode = !!attributeCategoryId;

	const [name, setName] = useState<string>('');
	const [sortOrder, setSortOrder] = useState<number>(0);
	const [selectedValueIds, setSelectedValueIds] = useState<number[]>([]);

	const [availableValues, setAvailableValues] = useState<AttributeValueItem[]>([]);
	const [isLoading, setIsLoading] = useState<boolean>(false);

	const loadData = async () => {
		setIsLoading(true);
		try {
			const valuesResponse = await authClient.get('/attributes/values');
			const valueData = valuesResponse.data.data.items;
			setAvailableValues(valueData || []);

			if (isEditMode) {
				const categoryResponse = await authClient.get(`/attributes/category/${attributeCategoryId}`);
				const { name, attributeValues, sortOrder } = categoryResponse.data.data;

				setName(name);
				setSortOrder(sortOrder);
				if (attributeValues && Array.isArray(attributeValues)) {
					setSelectedValueIds(attributeValues.map((v: any) => v.id));
				}
			}
		} catch (e) {
			toast.error('데이터를 불러오는 중 오류가 발생했습니다.');
			console.error(e);
		} finally {
			setIsLoading(false);
		}
	};

	useEffect(() => {
		void loadData();
	}, [attributeCategoryId, isEditMode]);

	const toggleValueId = (id: number) => {
		setSelectedValueIds((prev) => (prev.includes(id) ? prev.filter((v) => v !== id) : [...prev, id]));
	};

	const handleSubmit = async (e: FormEvent<HTMLFormElement>) => {
		e.preventDefault();

		if (!name.trim()) {
			toast.warn('카테고리 이름을 입력해주세요.');
			return;
		}
		if (selectedValueIds.length === 0) {
			toast.warn('최소 하나 이상의 속성 값을 선택해주세요.');
			return;
		}

		const payload = {
			name,
			sortOrder,
			attributeValueIds: selectedValueIds,
		};

		try {
			const response = isEditMode
				? await authClient.patch(`/attributes/category/${attributeCategoryId}`, payload)
				: await authClient.post('/attributes/category', payload);

			if (response.status === HttpStatusCode.Ok || response.status === HttpStatusCode.Created) {
				toast.success(isEditMode ? '수정되었습니다.' : '등록되었습니다.');
				navigate(-1);
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.message || e.message);
			} else {
				toast.error('오류가 발생했습니다.');
			}
		}
	};

	if (isLoading) {
		return <div>Loading...</div>;
	}

	return (
		<Card>
			<div className="p-3">
				<PageTitle>속성 카테고리 {isEditMode ? '수정' : '등록'}</PageTitle>
			</div>

			<form
				onSubmit={handleSubmit}
				className="p-3"
			>
				<div className="mb-4">
					<label className="block text-sm font-medium text-gray-700 mb-1">카테고리 이름</label>
					<input
						type="text"
						className="w-full border rounded p-2"
						value={name}
						onChange={(e) => setName(e.target.value)}
						placeholder="예: 베이지, 블루"
					/>
				</div>

				<div className="mb-4">
					<label className="block text-sm font-medium text-gray-700 mb-1">카테고리 정렬 순서</label>
					<input
						type="text"
						className="w-full border rounded p-2"
						value={sortOrder}
						onChange={(e) => setSortOrder(Number(e.target.value))}
						placeholder="예: 0"
					/>
				</div>

				<div className="mb-6">
					<div className="bg-gray-50 rounded-xl p-5 border border-gray-200 shadow-sm space-y-2 relative">
						<label className="block text-sm font-medium text-gray-700 mb-2">포함할 속성 값 선택</label>
						<div className="flex flex-wrap gap-2.5 pt-2">
							{availableValues.length > 0 ? (
								availableValues.map((attrValue) => {
									const isActive = selectedValueIds.includes(attrValue.id);

									return (
										<button
											key={attrValue.id}
											type="button"
											onClick={() => toggleValueId(attrValue.id)}
											className={`flex items-center px-4 py-1.5 rounded-full text-sm transition-all duration-200 border ${isActive ? 'bg-pink-50 text-pink-500 border-pink-200 font-semibold ring-1 ring-pink-300' : 'bg-white text-gray-600 border-gray-300 hover:bg-gray-50 hover:border-gray-400'}`}
										>
											{attrValue.value}
											{isActive && <MinusCircleIcon className="w-4 h-4 ml-1.5 text-pink-300" />}
										</button>
									);
								})
							) : (
								<div className="w-full py-4 text-center text-gray-400 text-sm italic">선택 가능한 속성 값이 없습니다.</div>
							)}
						</div>
					</div>

					<p className="text-xs text-gray-500 mt-2 ml-1">{selectedValueIds.length}개 선택됨</p>
				</div>

				<div className="flex justify-end">
					<button
						type="button"
						onClick={() => navigate(-1)}
						className="mr-2 px-4 py-2 border rounded hover:bg-gray-100"
					>
						취소
					</button>
					<button
						type="submit"
						className="px-4 py-2 bg-blue-600 text-white rounded hover:bg-blue-700"
					>
						{isEditMode ? '수정하기' : '등록하기'}
					</button>
				</div>
			</form>
		</Card>
	);
};

export default AttributeCategoryEditorPage;
