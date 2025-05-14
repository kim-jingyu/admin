import authClient from "apis/auth";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { uploadCdnImg } from "utils/file";
import Checkbox from "components/Form/Checkbox";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import { toast } from "react-toastify";

const CategoryEditor = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();

	const [category, setCategory] = useState({
		name: "",
		slug: "",
		imageUrl: "",
		measurementImageUrl: "",
		isOpen: true,
		parentCategoryId: "0",
	});

	const [categories, setCategories] = useState([]); // 모든 카테고리 목록

	useEffect(() => {
		authClient
			.get(`/categories/${categoryId}`)
			.then((res) => {
				const data = res.data.data;
				setCategory({
					name: data.name,
					slug: data.slug,
					imageUrl: data.imageUrl,
					measurementImageUrl: data.measurementImageUrl,
					isOpen: data.isOpen,
					parentCategoryId: data.parentCategory?.categoryId || 0,
				});
			})
			.catch((err) => console.error(err));

		authClient
			.get("/categories")
			.then((res) => setCategories(res.data.data.items))
			.catch((err) => console.error(err));
	}, [categoryId]);

	const handleChange = (e) => {
		if (e.target.type === "checkbox") {
			setCategory({ ...category, [e.target.name]: e.target.checked });
		} else {
			setCategory({ ...category, [e.target.name]: e.target.value });
		}
	};

	const uploadImage = async (file) => {
		try {
			return await uploadCdnImg(file);
		} catch (error) {
			console.error("An error occurred during the image upload process:", error);
		}
	};

	const handleImageUpload = async (e) => {
		const file = e.target.files[0];
		if (file) {
			const uploadedUrl = await uploadImage(file);
			if (uploadedUrl) {
				setCategory({ ...category, imageUrl: uploadedUrl });
			}
		}
	};

	const handleMeasurementImageUpload = async (e) => {
		const file = e.target.files[0];
		if (file) {
			const uploadedUrl = await uploadImage(file);
			if (uploadedUrl) {
				setCategory({ ...category, measurementImageUrl: uploadedUrl });
			}
		}
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		authClient
			.put(`/categories/${categoryId}`, { ...category, parentCategoryId: parseInt(category.parentCategoryId) })
			.then(() => {
				toast.success("카테고리 수정 완료");
				navigate("/category/list");
			})
			.catch((err) => {
				toast.error("카테고리 수정 실패");
				console.error(err);
			});
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>카테고리 수정</PageTitle>
				<form onSubmit={handleSubmit} className="mt-6 space-y-6">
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
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">슬러그</label>
							<input
								type="text"
								name="slug"
								value={category.slug}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상위 카테고리</label>
							<select
								name="parentCategoryId"
								value={category.parentCategoryId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500">
								<option value={0}>최상위 카테고리</option>
								{categories.map((cat) => (
									<option key={cat.categoryId} value={cat.categoryId}>
										{cat.name}
									</option>
								))}
							</select>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">공개여부</label>
							<div className="flex items-center">
								<Checkbox checked={category.isOpen} onChange={(checked) => setCategory({ ...category, isOpen: checked })} />
								<span className="ml-2 text-sm text-gray-600">{category.isOpen ? "공개" : "비공개"}</span>
							</div>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">카테고리 이미지</label>
							{category.imageUrl && (
								<div className="mt-2">
									<img src={category.imageUrl} alt="Category" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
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
									<img src={category.measurementImageUrl} alt="Category" className="w-32 h-32 object-cover rounded-lg shadow-sm" />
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
							onClick={() => navigate("/category/list")}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500">
							저장
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default CategoryEditor;
