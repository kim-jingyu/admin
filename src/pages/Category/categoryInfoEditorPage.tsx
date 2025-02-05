import { adminClient } from "apis/admin";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";

interface CategoryInfo {
	imagePlaceholder: string;
	imageNumber: string;
	imageInfo: string;
	sizeGuide: Record<string, string[]>;
	optionGuide: Record<string, string[]>;
	measurementGuide: Record<string, string[]>;
}

const CategoryInfoEditorPage = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();

	const [isCreate, setIsCreate] = useState(true);
	const [category, setCategory] = useState({ categoryId: categoryId, name: "" });
	const [categoryInfo, setCategoryInfo] = useState<CategoryInfo>({
		imagePlaceholder: "https://example.com/size_placeholder.png",
		imageNumber: "https://example.com/size_number.png",
		imageInfo: "https://example.com/size_info.png",
		sizeGuide: {
			핏감: ["타이트", "정사이즈", "루즈"],
			신축성: ["좋음", "보통", "없음"],
			비침: ["없음", "약간", "있음"],
			두께감: ["도톰", "보통", "얇음"],
		},
		optionGuide: {
			안감: ["있음", "없음", "기모"],
			촉감: ["부드러움", "보통", "까슬함"],
			계절감: ["봄/가을", "여름", "겨울"],
		},
		measurementGuide: {
			상의: ["총장", "어깨단면", "가슴단면", "소매길이"],
			하의: ["허리단면", "엉덩이단면", "허벅지단면", "밑위길이", "밑단단면"],
		},
	});

	useEffect(() => {
		fetchCategory();
		fetchCategoryInfo();
	}, [categoryId]);

	const fetchCategory = async () => {
		try {
			const res = await adminClient.get(`/categories/${categoryId}`);
			setCategory(res.data.data);
		} catch (error) {
			console.error("카테고리 정보 불러오기 실패:", error);
		}
	};

	const fetchCategoryInfo = async () => {
		try {
			const res = await adminClient.get(`/product-category-info/${categoryId}`);
			if (res.data.data) {
				const categoryInfo: CategoryInfo = {
					...res.data.data,
					sizeGuide: JSON.parse(res.data.data.sizeGuide),
					optionGuide: JSON.parse(res.data.data.optionGuide),
					measurementGuide: JSON.parse(res.data.data.measurementGuide),
				};
				setCategoryInfo(categoryInfo);
				setIsCreate(false);
			}
		} catch (error) {
			toast.warn("카테고리 가이드가 없는 상태입니다. 반드시 저장해주세요.");
			console.error("카테고리 가이드 불러오기 실패:", error);
		}
	};
    

	const handleChange = (e) => {
		const { name, value } = e.target;
		try {
			const data = JSON.parse(value);
			setCategoryInfo((prev) => ({
				...prev,
				[name]: data, // 입력값을 JSON 객체로 변환
			}));
		} catch (error) {
			toast.warn("형식을 맞추어 등록해주세요.");
			// console.error("JSON 파싱 오류:", error);
		}
	};

	const handleSubmit = async (e) => {
		e.preventDefault();
		try {
			const payload = {
				categoryId,
				...categoryInfo,
				sizeGuide: JSON.stringify(categoryInfo.sizeGuide),
				optionGuide: JSON.stringify(categoryInfo.optionGuide),
				measurementGuide: JSON.stringify(categoryInfo.measurementGuide),
			};

			if (isCreate) {
				await adminClient.post(`/product-category-info`, payload);
			} else {
				await adminClient.put(`/product-category-info/${categoryId}`, payload);
			}
			alert("카테고리 가이드가 저장되었습니다.");
			navigate("/category/list");
		} catch (error) {
			console.error("카테고리 정보 저장 실패:", error);
		}
	};

	return (
		<div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
			<h1 className="text-2xl font-bold text-gray-800 mb-6">카테고리 정보 수정</h1>

			{/* 🏷️ 카테고리 정보 */}
			<div className="p-4 bg-gray-100 rounded-md mb-6">
				<p className="text-lg font-semibold text-gray-700">카테고리 ID: {category.categoryId}</p>
				<p className="text-lg font-semibold text-gray-700">카테고리 이름: {category.name}</p>
			</div>

			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="block text-gray-700 font-semibold">Placeholder 이미지</label>
					<input
						type="text"
						name="imagePlaceholder"
						value={categoryInfo.imagePlaceholder}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg"
					/>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">Number 이미지</label>
					<input
						type="text"
						name="imageNumber"
						value={categoryInfo.imageNumber}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg"
					/>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">Info 이미지</label>
					<input type="text" name="imageInfo" value={categoryInfo.imageInfo} onChange={handleChange} className="w-full border-gray-300 rounded-lg" />
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">사이즈 가이드</label>
					<textarea
						name="sizeGuide"
						value={JSON.stringify(categoryInfo.sizeGuide, null, 2)}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500 h-32"
					/>
				</div>

				<div>
					<label className="block text-gray-700 font-semibold">옵션 가이드</label>
					<textarea
						name="optionGuide"
						value={JSON.stringify(categoryInfo.optionGuide, null, 2)}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500 h-32"
					/>
				</div>

				<div>
					<label className="block text-gray-700 font-semibold">측정 가이드</label>
					<textarea
						name="measurementGuide"
						value={JSON.stringify(categoryInfo.measurementGuide, null, 2)}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500 h-32"
					/>
				</div>

				<button type="submit" className="mt-6 bg-blue-600 text-white px-6 py-2 rounded hover:bg-blue-700 transition">
					저장
				</button>
			</form>
		</div>
	);
};

export default CategoryInfoEditorPage;
