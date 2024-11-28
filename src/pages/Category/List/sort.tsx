import { AdminClient, adminClient } from "apis/admin";
import { URI } from "constant/path";
import React, { useState, useEffect } from "react";
import { DndProvider, useDrag, useDrop } from "react-dnd";
import { HTML5Backend } from "react-dnd-html5-backend";
import { toast } from "react-toastify";

const ItemType = "CATEGORY";
const CategoryItem = ({ category, index, moveCategory, setCategoryName, toggleCollapse, isCollapsed, children }) => {
	const [{ isDragging }, dragRef] = useDrag({
		type: ItemType,
		item: {
			categoryId: category.categoryId,
			index,
			parentCategoryId: category.parentCategoryId,
		},
		collect: (monitor) => ({
			isDragging: monitor.isDragging(),
		}),
	});

	const [, dropRef] = useDrop({
		accept: ItemType,
		hover: (item: any) => {
			if (item.index !== index || item.parentCategoryId !== category.parentCategoryId) {
				moveCategory(item.categoryId, category.categoryId, item.parentCategoryId, category.parentCategoryId);
				item.index = index; // 현재 인덱스로 업데이트
				item.parentCategoryId = category.parentCategoryId; // 부모 ID 업데이트
			}
		},
	});

	return (
		<div ref={(node) => dragRef(dropRef(node))} className="mb-2">
			<div className={`p-2 flex justify-between items-center bg-white shadow-md rounded ${isDragging ? "opacity-50" : "opacity-100"}`}>
				<button onClick={() => toggleCollapse(category.categoryId)} className="text-gray-500 mr-2">
					{isCollapsed ? "▶" : "▼"}
				</button>
				<input
					type="text"
					value={category.name}
					onChange={(e) => setCategoryName(category.categoryId, e.target.value)}
					className="flex-grow border border-gray-300 rounded p-2 mr-2 text-sm"
				/>
				<span className="text-gray-500 cursor-move">☰</span>
			</div>
			{!isCollapsed && children && <div className="ml-6">{children}</div>}
		</div>
	);
};

// 카테고리 관리 메인 컴포넌트
const CategorySort = () => {
	const [categories, setCategories] = useState([]);
	const [categoryInfos, setCategoryInfos] = useState([]);
	const [isLoading, setIsLoading] = useState(false);
	const [collapsed, setCollapsed] = useState({});

	// 초기 데이터 로드
	useEffect(() => {
		fetchCategories();
	}, []);

	// 데이터 정규화 함수
	const normalizeData = (data) => {
		return data
			.map((item) => ({
				...item,
				parentCategoryId: item.parentCategory?.categoryId || null, // parentCategory에서 ID 추출
				sortOrder: item.sortOrder || 0, // sortOrder 기본값 설정
			}))
			.sort((a, b) => a.sortOrder - b.sortOrder); // sortOrder에 따라 정렬
	};

	const fetchCategories = async () => {
		setIsLoading(true);
		try {
			const params = {
				page: 1,
				limit: 100,
			};
			// const response = await fetch("/categories");
			// const data = await response.json();
			const ret = await adminClient.get(`/categories`, { params });

			const normalizedData = normalizeData(ret.data.data.items);
			console.log("Normalized Data:", normalizedData);

			setCategories(normalizedData);
		} catch (error) {
			console.error("카테고리 데이터를 가져오는 중 오류 발생:", error);
		} finally {
			setIsLoading(false);
		}
	};

	const toggleCollapse = (categoryId) => {
		setCollapsed((prev) => ({ ...prev, [categoryId]: !prev[categoryId] }));
	};
	const moveCategory = (fromIndex, toIndex, fromParentCategoryId, toParentCategoryId) => {
		const updatedCategories = [...categories];

		// 이동할 아이템 찾기
		const movingItemIndex = updatedCategories.findIndex((item) => item.categoryId === fromIndex && item.parentCategoryId === fromParentCategoryId);

		if (movingItemIndex === -1) return; // 이동할 아이템이 없으면 종료

		// 이동할 아이템 추출
		const [movingItem] = updatedCategories.splice(movingItemIndex, 1);

		// 부모 ID 변경
		movingItem.parentCategoryId = toParentCategoryId;

		// 삽입 위치 계산
		const insertionIndex = updatedCategories.findIndex((item) => item.categoryId === toIndex && item.parentCategoryId === toParentCategoryId);

		// 새 위치에 삽입
		if (insertionIndex !== -1) {
			updatedCategories.splice(insertionIndex + 1, 0, movingItem);
		} else {
			updatedCategories.push(movingItem); // 대상이 없으면 맨 끝에 삽입
		}

		// 부모별로 sortOrder 재계산
		const groupedCategories = groupByParent(updatedCategories);

		Object.keys(groupedCategories).forEach((parentId) => {
			groupedCategories[parentId].forEach((category, index) => {
				category.sortOrder = index; // 각 그룹에서 정렬 순서 설정
			});
		});

		setCategories(updatedCategories);
	};

	const setCategoryName = (categoryId, name) => {
		setCategories((prev) => prev.map((item) => (item.categoryId === categoryId ? { ...item, name } : item)));
	};

	// 부모별로 카테고리를 그룹화하는 함수
	const groupByParent = (categories) => {
		return categories.reduce((acc, category) => {
			const parentId = category.parentCategoryId || "null";
			if (!acc[parentId]) {
				acc[parentId] = [];
			}
			acc[parentId].push(category);
			return acc;
		}, {});
	};

	const handleSave = async () => {
		try {
			console.log("[handleSave]", categories);
			// 정렬된 카테고리를 저장
			await adminClient.put(`/categories/sort`, { categories });
			toast.success("카테고리가 저장되었습니다!");
		} catch (error) {
			console.error("카테고리를 저장하는 중 오류 발생:", error);
			toast.error("저장 중 문제가 발생했습니다.");
		}
	};

	const renderTree = (parentCategoryId) => {
		return categories
			.filter((item) => item.parentCategoryId === parentCategoryId)
			.map((category, index) => (
				<CategoryItem
					key={category.categoryId}
					category={category}
					index={index}
					moveCategory={moveCategory}
					setCategoryName={setCategoryName}
					toggleCollapse={toggleCollapse}
					isCollapsed={collapsed[category.categoryId]}>
					{renderTree(category.categoryId)}
				</CategoryItem>
			));
	};

	return (
		<DndProvider backend={HTML5Backend}>
			<div className="p-6 bg-gray-100 min-h-screen">
				<div className="bg-white shadow-lg rounded-md p-6 max-w-3xl mx-auto">
					<h1 className="text-2xl font-bold mb-4">카테고리 관리</h1>
					{renderTree(null)}
					<button onClick={handleSave} className="mt-4 bg-blue-500 text-white py-2 px-4 rounded hover:bg-blue-600">
						저장
					</button>
				</div>
			</div>
		</DndProvider>
	);
};

export default CategorySort;
