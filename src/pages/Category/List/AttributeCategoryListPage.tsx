import React, { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom'; // 페이지 이동을 위해 추가
import { DndProvider, useDrag, useDrop } from 'react-dnd';
import { HTML5Backend } from 'react-dnd-html5-backend';
import { toast } from 'react-toastify';
import { AxiosError, HttpStatusCode } from 'axios';

import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import authClient from '../../../apis/axios/auth';
import { URI } from '../../../common/path';
import _ from 'lodash';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';

const ItemType = 'ATTRIBUTE_CATEGORY';

type AttributeCategory = {
	attributeCategoryId: number;
	name: string;
	sortOrder: number;
};

const CategoryRow = ({
	category,
	index,
	moveRow,
	onEdit,
	onDelete,
}: {
	category: AttributeCategory;
	index: number;
	moveRow: (fromIndex: number, toIndex: number) => void;
	onEdit: (id: number) => void;
	onDelete: (category: AttributeCategory) => void;
}) => {
	const [{ isDragging }, dragRef] = useDrag({
		type: ItemType,
		item: { index },
		collect: (monitor) => ({ isDragging: monitor.isDragging() }),
	});

	const [, dropRef] = useDrop({
		accept: ItemType,
		hover: (item: { index: number }) => {
			if (item.index !== index) {
				moveRow(item.index, index);
				item.index = index;
			}
		},
	});

	return (
		<div
			ref={(node) => dragRef(dropRef(node))}
			className={`p-4 bg-white border border-gray-200 rounded-lg shadow-sm mb-2 transition-all hover:shadow-md ${
				isDragging ? 'opacity-50 ring-2 ring-[#F08080]' : ''
			}`}
		>
			<div className="flex items-center justify-between">
				<div className="flex items-center gap-4">
					<span className="text-gray-400 cursor-grab active:cursor-grabbing p-1">
						<svg
							className="w-6 h-6"
							fill="none"
							stroke="currentColor"
							viewBox="0 0 24 24"
						>
							<path
								strokeLinecap="round"
								strokeLinejoin="round"
								strokeWidth={2}
								d="M4 8h16M4 16h16"
							/>
						</svg>
					</span>

					<div>
						<div className="text-base font-semibold text-gray-800">{category.name}</div>
						<div className="text-xs text-gray-400 mt-0.5">ID: {category.attributeCategoryId}</div>
					</div>
				</div>

				<div className="flex items-center gap-3">
					<span className="text-xs font-mono text-gray-500 mr-2">순서: {category.sortOrder}</span>
					<button
						onClick={() => onEdit(category.attributeCategoryId)}
						className="px-3 py-1.5 text-sm text-blue-600 bg-blue-50 rounded hover:bg-blue-100 transition-colors"
					>
						수정
					</button>
					<button
						onClick={() => onDelete(category)}
						className="px-3 py-1.5 text-sm text-red-600 bg-red-50 rounded hover:bg-red-100 transition-colors"
					>
						삭제
					</button>
				</div>
			</div>
		</div>
	);
};

const AttributeCategoryListPage = () => {
	const navigate = useNavigate();
	const [categories, setCategories] = useState<AttributeCategory[]>([]);
	const [isLoading, setIsLoading] = useState(false);
	const [isSaving, setIsSaving] = useState(false);
	const [refreshKey, setRefreshKey] = useState<string>(_.uniqueId());
	const [attributeCategoryModal, setAttributeCategoryModal] = useState<boolean>(false);
	const [targetCategory, setTargetCategory] = useState<AttributeCategory>(null);

	useEffect(() => {
		void fetchData();
	}, [refreshKey]);

	const fetchData = async () => {
		setIsLoading(true);
		try {
			const response = await authClient.get('/attributes/categories');
			const items = response.data.data || [];

			setCategories(
				items.map((item: any) => ({
					attributeCategoryId: item.attributeCategoryId,
					name: item.name,
					sortOrder: item.sortOrder ?? 0,
				})),
			);
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.data?.message || e.message);
			} else {
				toast.error('데이터를 불러오는 중 오류가 발생했습니다.');
			}
		} finally {
			setIsLoading(false);
		}
	};

	const moveRow = useCallback((fromIndex: number, toIndex: number) => {
		setCategories((prev) => {
			const next = [...prev];
			const [moved] = next.splice(fromIndex, 1);
			next.splice(toIndex, 0, moved);
			return next.map((c, idx) => ({ ...c, sortOrder: idx + 1 }));
		});
	}, []);

	const handleSaveOrder = async () => {
		if (categories.length === 0) return;
		setIsSaving(true);
		try {
			const attributeCategorySorts = categories.map((c) => ({
				attributeCategoryId: c.attributeCategoryId,
				sortOrder: c.sortOrder,
			}));

			const response = await authClient.put('/attributes/categories/sort', { attributeCategorySorts });

			if (response.status === HttpStatusCode.Ok) {
				toast.success('카테고리 순서가 저장되었습니다.');
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error('카테고리 순서 저장 실패:', e.stack);
				toast.error(e.response?.data?.data?.message || e.message);
			}
		} finally {
			setRefreshKey(_.uniqueId());
			setIsSaving(false);
		}
	};

	const deleteAttributeCategory = async (attributeCategoryId: number) => {
		try {
			const response = await authClient.delete(`/attributes/category/${attributeCategoryId}`);

			if (response.status === HttpStatusCode.Ok) {
				toast.success('삭제되었습니다.');
				setCategories((prev) => prev.filter((c) => c.attributeCategoryId !== attributeCategoryId));
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.response?.data?.data?.message || e.message);
			}
		} finally {
			setRefreshKey(_.uniqueId());
			setAttributeCategoryModal(false);
		}
	};

	const setDeleteData = (category: AttributeCategory) => {
		setAttributeCategoryModal(true);
		setTargetCategory(category);
	};

	const handleEdit = (id: number) => {
		navigate(`${URI.ATTRIBUTE_CATEGORY_EDITOR}/${id}`);
	};

	const handleCreate = () => {
		navigate(URI.ATTRIBUTE_CATEGORY_EDITOR);
	};

	return (
		<DndProvider backend={HTML5Backend}>
			<Card>
				<div className="p-5">
					<div className="flex justify-between items-center mb-6">
						<PageTitle>속성 카테고리 관리</PageTitle>
						<div className="flex gap-2">
							<button
								onClick={handleCreate}
								className="px-4 py-2 bg-gray-100 text-gray-700 rounded hover:bg-gray-200 text-sm font-medium"
							>
								+ 카테고리 추가
							</button>
							<button
								onClick={handleSaveOrder}
								disabled={isLoading || isSaving}
								className={`px-4 py-2 text-white rounded text-sm font-medium shadow-sm 
                                    ${isLoading || isSaving ? 'bg-[#F08080] cursor-not-allowed' : 'bg-[#F08080] hover:bg-[#E07070]'}`}
							>
								{isSaving ? '저장 중...' : '순서 저장'}
							</button>
						</div>
					</div>

					<div className="bg-gray-50 p-4 rounded-xl min-h-[400px]">
						{isLoading ? (
							<div className="flex justify-center items-center h-40 text-gray-500">로딩 중...</div>
						) : categories.length > 0 ? (
							<div className="space-y-2">
								{categories.map((category, index) => (
									<CategoryRow
										key={category.attributeCategoryId}
										index={index}
										category={category}
										moveRow={moveRow}
										onEdit={handleEdit}
										onDelete={setDeleteData}
									/>
								))}
							</div>
						) : (
							<div className="flex justify-center items-center h-40 text-gray-400 italic border-2 border-dashed border-gray-300 rounded-lg">
								등록된 카테고리가 없습니다.
							</div>
						)}
					</div>

					<div className="mt-4 text-xs text-gray-500 text-right">
						* 항목을 드래그하여 순서를 변경한 후 <b>[순서 저장]</b> 버튼을 눌러주세요.
					</div>
				</div>

				{attributeCategoryModal && (
					<ConfirmModal
						phrase={`${targetCategory.name} 속성 카테고리 삭제 확인`}
						onClose={() => setAttributeCategoryModal(false)}
						onConfirm={() => deleteAttributeCategory(targetCategory.attributeCategoryId)}
					></ConfirmModal>
				)}
			</Card>
		</DndProvider>
	);
};

export default AttributeCategoryListPage;
