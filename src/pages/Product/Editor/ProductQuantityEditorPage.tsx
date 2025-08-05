import authClient from "apis/auth";
import Card from "components/Card";
import Button from "components/Form/Button";
import InputUpperLabel from "components/Form/Input/Label/InputUpper";
import PageTitle from "components/Title/Page";
import React, {useEffect, useMemo, useRef, useState} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import {generateVariantOptions, VariantOption} from "../../../utils/variantOptionUtil";
import {useProductParams} from "../../../contexts/ProductParamContext";
import {COLOR_ATTRIBUTE_ID, SIZE_ATTRIBUTE_ID} from "../../../common/config";

interface AttributeType {
	id: number;
	name: string;
	values: AttributeValue[];
}

interface AttributeValue {
	id: number;
	value: string;
	group?: string;
	sortOrder?: number;
}

interface Option {
	id?: number | null;
	attributeTypeId: number;
	attributeValueId: number;
	stock: number;
	additionalPrice: number;
}

const ProductQuantityEditorPage = () => {
	const additionalParams = useProductParams();
	const navigate = useNavigate();
	const { productId } = useParams();
	const quillRef = useRef(null);
	const [productOptions, setProductOptions] = useState<Option[]>([]);
	const [attributeTypes, setAttributeTypes] = useState<AttributeType[]>([]);
	const [attributeValues, setAttributeValues] = useState<{ [key: number]: AttributeValue[] }>({});
	const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);
	const [variantOptions, setVariantOptions] = useState<VariantOption[]>([]);
	const selectedColors = productOptions
		.filter((opt) => opt.attributeTypeId === COLOR_ATTRIBUTE_ID)
		.map((opt) => opt.attributeValueId);

	const selectedSizes = productOptions
		.filter((opt) => opt.attributeTypeId === SIZE_ATTRIBUTE_ID)
		.map((opt) => opt.attributeValueId);

	const colorTypeId = useMemo(() => {
		return attributeTypes.find((t) => t.name === 'color')?.id;
	}, [attributeTypes]);

	const sizeTypeId = useMemo(() => {
		return attributeTypes.find((t) => t.name === 'size')?.id;
	}, [attributeTypes]);
	
	useEffect(() => {
		loadInitialData();
	}, []);

	useEffect(() => {
		if (productId && isInitialDataLoaded) {
			loadProductData();
		}
	}, [productId, isInitialDataLoaded]);

	const loadInitialData = async () => {
		try {
			const [attributeTypeRes] = await Promise.all([
				authClient.get("/attributes/type-values?isOption=true"),
			]);
			const attributeTypes = attributeTypeRes.data.data.items;
			setAttributeTypes(attributeTypes);

			const attributeValues = attributeTypes.map((attr: AttributeType) => attr.values);
			const valueMap = attributeTypes.reduce((acc: { [key: number]: AttributeValue[] }, attr: AttributeType, index: number) => {
				acc[attr.id] = attributeValues[index] || [];
				return acc;
			}, {});
			setAttributeValues(valueMap);

			setIsInitialDataLoaded(true);
		} catch (error) {
			console.error("Error loading initial data:", error);
			toast.error("초기 데이터를 불러오는데 실패했습니다. " + (error.response?.data?.message ?? "운영자에게 문의해주세요"));
		}
	};

	const loadProductData = async () => {
		try {
			const [productRes, attributesRes] = await Promise.all([
				authClient.get(`/products/${productId}/by-status`, { params: { status: additionalParams.productParams.status }}),
				authClient.get(`/product-attributes/products/${productId}/with-option?isOption=true`),
			]);
			const product = productRes.data.data;
			const attributes = attributesRes.data.data ?? [];

			const options = attributes.map((attr: any) => ({
				id: attr.id,
				attributeTypeId: attr.attributeType.id,
				attributeValueId: attr.attributeValue.id,
				stock: parseInt(attr.stock, 10) || 0,
				additionalPrice: parseFloat(attr.additionalPrice) || 0,
			}));

			setProductOptions(options);
			generateVariantOptions(product, setVariantOptions);

			quillRef.current?.setContents(product.contents || []);
		} catch (error) {
			console.error("Error loading product:", error);
			toast.error("상품 정보를 불러오는데 실패했습니다. " + (error.response?.data?.message ?? "운영자에게 문의해주세요"));
		}
	};

	const handleSave = async () => {
		const body = {
			variantOptions,
		};

		try {
			await authClient.put(`/products/quantity-for-options/${productId}`, body);
			toast.success("재고가 성공적으로 수정되었습니다");
			navigate("/product/quantity/management");
		} catch (error: any) {
			console.error("상품 저장 중 오류 발생:", error);
			toast.error("상품 저장에 실패했습니다. " + (error.response?.data?.message ?? "운영자에게 문의해주세요"));
		}
	};

	return (
		<Card>
			<div className="p-6">
				<div className="flex justify-between items-center mb-6">
					<PageTitle>{"재고 수정"}</PageTitle>
				</div>

				<Card paddingClassNames="mb-6">
					<div className="p-6 space-y-6">
						<div className="space-y-4">
							{selectedColors.length > 0 ? selectedSizes.length > 0 && (
								<div className="border rounded-lg p-4 space-y-4">
									<InputUpperLabel>선택된 색상-사이즈별 수량 입력</InputUpperLabel>

									<table className="w-full border mt-4">
										<thead>
										<tr className="bg-gray-100">
											<th className="border p-2">색상</th>
											<th className="border p-2">사이즈</th>
											<th className="border p-2">수량</th>
										</tr>
										</thead>
										<tbody>
										{selectedColors.map((colorId) =>
											selectedSizes.map((sizeId) => {
												const color = attributeValues[colorTypeId]?.find((v) => v.id === colorId);
												const size = attributeValues[sizeTypeId]?.find((v) => v.id === sizeId);
												if (!color || !size) return null;

												const existing = variantOptions.find(
													(v) => v.colorId === colorId && v.sizeId === sizeId,
												);

												return (
													<tr key={`${colorId}-${sizeId}`}>
														<td className="border p-2">{color.value}</td>
														<td className="border p-2">{size.value}</td>
														<td className="border p-2">
															<input
																type="number"
																min="0"
																className="w-24 border px-2 py-1 rounded"
																placeholder="수량"
																value={existing?.quantity ?? ''}
																onChange={(e) => {
																	const qty = parseInt(e.target.value) || 0;
																	setVariantOptions((prev) => {
																		const copy = [...prev];
																		const idx = copy.findIndex(
																			(v) => v.colorId === colorId && v.sizeId === sizeId,
																		);

																		if (idx >= 0) {
																			copy[idx].quantity = qty;
																		} else {
																			copy.push({ colorId, sizeId, quantity: qty });
																		}

																		return copy;
																	});
																}}
															/>
														</td>
													</tr>
												);
											}),
										)}
										</tbody>
									</table>
								</div>
							) : (
								<div className="border rounded-lg p-4 space-y-4">
									<InputUpperLabel>선택된 사이즈별 수량 입력</InputUpperLabel>

									<table className="w-full border mt-4">
										<thead>
										<tr className="bg-gray-100">
											<th className="border p-2">사이즈</th>
											<th className="border p-2">수량</th>
										</tr>
										</thead>
										<tbody>
										{selectedSizes.map((sizeId) => {
												const size = attributeValues[sizeTypeId]?.find((v) => v.id === sizeId);
												if (!size) return null;

												const existing = variantOptions.find(
													(v) => v.sizeId === sizeId,
												);

												return (
													<tr key={`${sizeId}`}>
														<td className="border p-2">{size.value}</td>
														<td className="border p-2">
															<input
																type="number"
																min="0"
																className="w-24 border px-2 py-1 rounded"
																placeholder="수량"
																value={existing?.quantity ?? ''}
																onChange={(e) => {
																	const qty = parseInt(e.target.value) || 0;
																	setVariantOptions((prev) => {
																		const copy = [...prev];
																		const idx = copy.findIndex(
																			(v) => v.sizeId === sizeId,
																		);

																		if (idx >= 0) {
																			copy[idx].quantity = qty;
																		} else {
																			copy.push({ sizeId, quantity: qty });
																		}

																		return copy;
																	});
																}}
															/>
														</td>
													</tr>
												);
											},
										)}
										</tbody>
									</table>
								</div>
							)}
						</div>
					</div>
				</Card>

				<div className="flex justify-end space-x-3">
					<Button size="lg" variant="outline" onButtonClicked={() => navigate(-1)}>
						뒤로
					</Button>
					<Button size="lg" onButtonClicked={handleSave}>
						{productId ? "수정" : "생성"}
					</Button>
				</div>
			</div>
		</Card>
	);
};

export default ProductQuantityEditorPage;
