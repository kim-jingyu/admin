import React, { FormEvent, useEffect, useState } from 'react';
import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import { useNavigate, useParams } from 'react-router-dom';
import { AxiosError, HttpStatusCode } from 'axios';
import { toast } from 'react-toastify';
import authClient from '../../../apis/axios/auth';
import { CheckCircle2, Hash, MinusCircle, Save, Tag, X } from 'lucide-react';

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
				className="p-6 bg-white"
			>
				<div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
					<div className="space-y-2">
						<label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
							<Tag className="w-4 h-4 text-gray-400" />
							카테고리 이름
						</label>
						<div className="relative">
							<input
								type="text"
								className="w-full pl-4 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-100 focus:border-pink-500 transition-all outline-none placeholder:text-gray-400"
								value={name}
								onChange={(e) => setName(e.target.value)}
								placeholder="예: 컬러, 사이즈"
							/>
						</div>
					</div>

					<div className="space-y-2">
						<label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
							<Hash className="w-4 h-4 text-gray-400" />
							정렬 순서
						</label>
						<div className="relative">
							<input
								type="number"
								className="w-full pl-4 pr-4 py-2.5 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-pink-100 focus:border-pink-500 transition-all outline-none placeholder:text-gray-400"
								value={sortOrder}
								onChange={(e) => setSortOrder(Number(e.target.value))}
								placeholder="예: 1"
							/>
						</div>
					</div>
				</div>

				<div className="mb-8">
					<div className="flex items-center justify-between mb-3">
						<label className="text-sm font-semibold text-gray-700 flex items-center gap-1.5">
							<CheckCircle2 className="w-4 h-4 text-gray-400" />
							포함할 속성 값 선택
						</label>
						<span className="text-xs font-medium text-gray-500 bg-gray-100 px-2 py-1 rounded-md">{selectedValueIds.length}개 선택됨</span>
					</div>

					<div className="bg-gray-50/50 rounded-xl p-6 border border-gray-200 shadow-[inset_0_2px_4px_rgba(0,0,0,0.02)] min-h-[120px]">
						<div className="flex flex-wrap gap-2.5">
							{availableValues.length > 0 ? (
								availableValues.map((attrValue) => {
									const isActive = selectedValueIds.includes(attrValue.id);
									return (
										<button
											key={attrValue.id}
											type="button"
											onClick={() => toggleValueId(attrValue.id)}
											className={`
                                    group flex items-center px-4 py-2 rounded-lg text-sm transition-all duration-200 border select-none
                                    ${
										isActive
											? 'bg-white text-[#F08080] border-[#F08080] shadow-sm ring-1 ring-[#F08080]/50 font-semibold hover:border-[#E07070]'
											: 'bg-white text-gray-500 border-gray-200 hover:bg-gray-50 hover:border-gray-300 hover:text-gray-700'
									}
                                `}
										>
											{attrValue.value}
											{isActive && (
												<MinusCircle className="w-4 h-4 ml-2 text-[#F08080] group-hover:text-red-400 transition-colors" />
											)}
										</button>
									);
								})
							) : (
								<div className="w-full flex flex-col items-center justify-center py-8 text-gray-400">
									<span className="text-sm">선택 가능한 속성 값이 없습니다.</span>
								</div>
							)}
						</div>
					</div>
				</div>

				<div className="flex justify-end items-center gap-3 pt-4 border-t border-gray-100">
					<button
						type="button"
						onClick={() => navigate(-1)}
						className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-gray-600 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 hover:text-gray-800 transition-colors focus:ring-2 focus:ring-gray-100 outline-none"
					>
						<X className="w-4 h-4" />
						취소
					</button>
					<button
						type="submit"
						className="flex items-center gap-2 px-5 py-2.5 text-sm font-medium text-white bg-[#F08080] rounded-lg shadow-sm hover:bg-[#E07070] hover:shadow transition-all focus:ring-2 focus:ring-[#F08080]/50 outline-none"
					>
						<Save className="w-4 h-4" />
						{isEditMode ? '변경사항 저장' : '새 카테고리 등록'}
					</button>
				</div>
			</form>
		</Card>
	);
};

export default AttributeCategoryEditorPage;
