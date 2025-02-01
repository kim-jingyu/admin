import React, { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import { adminClient } from "apis/admin";
import { uploadCdnImg } from "utils/file";

const CategoryEditor = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();

	const [category, setCategory] = useState({
		name: "",
		slug: "",
		imageUrl: "",
		// sortOrder: 100,
		parentCategoryId: "0",
	});

	const [categories, setCategories] = useState([]); // 모든 카테고리 목록

	useEffect(() => {
		adminClient
			.get(`/categories/${categoryId}`)
			.then((res) => {
				const data = res.data.data;
				setCategory({
					name: data.name,
					slug: data.slug,
					imageUrl: data.imageUrl,
					// sortOrder: data.sortOrder,
					parentCategoryId: data.parentCategory?.categoryId || 0, // parentCategory 객체에서 ID 가져오기
				});
			})
			.catch((err) => console.error(err));
		// .then((res) => setCategory(res.data.data))
		// .catch((err) => console.error(err));

		adminClient
			.get("/categories")
			.then((res) => setCategories(res.data.data.items))
			.catch((err) => console.error(err));
	}, [categoryId]);

	const handleChange = (e) => {
		setCategory({ ...category, [e.target.name]: e.target.value });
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

	const handleSubmit = (e) => {
		e.preventDefault();
		adminClient
			.put(`/categories/${categoryId}`, { ...category, parentCategoryId: parseInt(category.parentCategoryId) })
			.then(() => {
				alert("Category updated successfully!");
				navigate("/category/list");
			})
			.catch((err) => console.error(err));
	};

	return (
		<div className="max-w-4xl mx-auto p-6 bg-white shadow-md rounded-lg mt-10">
			<h1 className="text-2xl font-bold text-gray-800 mb-6">Edit Category</h1>
			<form onSubmit={handleSubmit} className="space-y-4">
				<div>
					<label className="block text-gray-700 font-semibold">Name</label>
					<input
						type="text"
						name="name"
						value={category.name}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">Slug</label>
					<input
						type="text"
						name="slug"
						value={category.slug}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div>
				{/* <div>
					<label className="block text-gray-700 font-semibold">Sort Order</label>
					<input
						type="number"
						name="sort_order"
						value={category.sort_order}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500"
					/>
				</div> */}
				<div>
					<label className="block text-gray-700 font-semibold">Parent Category</label>
					<select
						name="parentCategoryId"
						value={category.parentCategoryId}
						onChange={handleChange}
						className="w-full border-gray-300 rounded-lg shadow-sm focus:ring focus:ring-blue-300 focus:border-blue-500">
						<option value={0}>최상위 카테고리</option>
						{categories.map((cat) => (
							<option key={cat.categoryId} value={cat.categoryId}>
								{cat.name}
							</option>
						))}
					</select>
				</div>
				<div>
					<label className="block text-gray-700 font-semibold">Image</label>
					{category.imageUrl && <img src={category.imageUrl} alt="Category" className="w-32 h-32 object-cover rounded mt-2" />}
					<input type="file" accept="image/*" onChange={handleImageUpload} className="w-full border-gray-300 rounded-lg shadow-sm mt-2" />
				</div>
				<button type="submit" className="mt-6 bg-green-600 text-white px-6 py-2 rounded hover:bg-green-700 transition">
					Save Changes
				</button>
			</form>
		</div>
	);
};

export default CategoryEditor;
