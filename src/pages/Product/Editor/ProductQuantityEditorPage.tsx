import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import InputUpperLabel from 'components/Form/Input/Label/InputUpper';
import SpinnerMedium from 'components/Spinner/Medium';
import PageTitle from 'components/Title/Page';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { generateVariantOptions, VariantOption } from 'utils/variantOptionUtil';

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

const ProductQuantityEditorPage = () => {
	const navigate = useNavigate();
	const { productId } = useParams();

	const [attributeTypes, setAttributeTypes] = useState<AttributeType[]>([]);
	const [attributeValues, setAttributeValues] = useState<{ [key: number]: AttributeValue[] }>({});
	const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);
	const [isSaving, setIsSaving] = useState(false);

	const [selectedOptions, setSelectedOptions] = useState<{ [typeId: number]: Set<number> }>({});
	const [variantOptions, setVariantOptions] = useState<VariantOption[]>([]);

	useEffect(() => {
		loadInitialData();
	}, []);

	useEffect(() => {
		if (productId && isInitialDataLoaded) {
			loadProductData();
		}
	}, [productId, isInitialDataLoaded]);

	useEffect(() => {
		setVariantOptions((prev) => {
			const generated = generateVariantOptions(selectedOptions);

			const prevMap = new Map<string, { quantity: number; additionalPrice: number }>();
			for (const variant of prev) {
				const key = variant.attributes
					.map((attr) => `${attr.attributeTypeId}:${attr.attributeValueId}`)
					.sort()
					.join('-');
				prevMap.set(key, { quantity: variant.quantity, additionalPrice: variant.additionalPrice });
			}

			return generated.map((gen) => {
				const key = gen.attributes
					.map((attr) => `${attr.attributeTypeId}:${attr.attributeValueId}`)
					.sort()
					.join('-');
				const previousValue = prevMap.get(key);
				const existingQuantity = previousValue?.quantity || 0;
				const existingAdditionalPrice = previousValue?.additionalPrice || 0;

				return {
					...gen,
					quantity: existingQuantity,
					additionalPrice: existingAdditionalPrice,
				};
			});
		});
	}, [selectedOptions]);

	const loadInitialData = async () => {
		try {
			const attributeTypeRes = await authClient.get('/attributes/type-values?isOption=true');
			const attrTypes = attributeTypeRes.data.data.items;
			setAttributeTypes(attrTypes);
			setAttributeValues(
				attrTypes.reduce((acc: any, attr: AttributeType) => {
					acc[attr.id] = attr.values || [];
					return acc;
				}, {}),
			);
			setIsInitialDataLoaded(true);
		} catch (error) {
			toast.error('초기 데이터를 불러오는데 실패했습니다.');
		}
	};

	const loadProductData = async () => {
		try {
			const [productRes, attributesRes] = await Promise.all([
				authClient.get(`/products/${productId}/by-status`, { params: { status: 'ON_SALE' } }),
				authClient.get(`/product-attributes/products/${productId}/with-option`, { params: { isOption: true, status: 'ON_SALE' } }),
			]);

			const product = productRes.data.data;
			const attributes = attributesRes.data.data ?? [];

			const selectedMap: { [typeId: number]: Set<number> } = {};
			attributes.forEach((attr: any) => {
				if (!selectedMap[attr.attributeType.id]) selectedMap[attr.attributeType.id] = new Set();
				selectedMap[attr.attributeType.id].add(attr.attributeValue.id);
			});
			setSelectedOptions(selectedMap);

			if (product.attributeCombinations) {
				const initialVariantOptions = product.attributeCombinations.map((combination: any) => ({
					quantity: combination.quantity,
					attributes: combination.combinationsMapping.map((mapping: any) => ({
						attributeTypeId: mapping.attribute.attributeType.id,
						attributeValueId: mapping.attribute.attributeValue.id,
					})),
					additionalPrice: Number(combination.additionalPrice),
				}));
				setVariantOptions(initialVariantOptions);
			}
		} catch (error) {
			toast.error('상품 정보를 불러오는데 실패했습니다.');
		}
	};

	const handleSave = async () => {
		if (isSaving) return;
		setIsSaving(true);

		try {
			await authClient.put(`/products/quantity-for-options/${productId}`, { variantOptions });
			toast.success('재고가 성공적으로 수정되었습니다');
			navigate('/product/quantity/management');
		} catch {
			toast.error('재고 수정에 실패했습니다.');
		} finally {
			setIsSaving(false);
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{'재고 수정'}</PageTitle>

				{variantOptions.length > 0 && (
					<div className="border rounded-lg p-4 mt-6">
						<InputUpperLabel>선택된 옵션별 재고 수량, 추가 금액 입력</InputUpperLabel>
						<table className="w-full border mt-4">
							<thead>
								<tr>
									{Object.keys(selectedOptions).map((typeId) => (
										<th
											key={typeId}
											className="border p-2"
										>
											{attributeTypes.find((a) => a.id === Number(typeId))?.name}
										</th>
									))}
									<th className="border p-2">수량</th>
									<th className="border p-2">추가 금액</th>
								</tr>
							</thead>
							<tbody>
								{variantOptions.map((option, index) => (
									<tr key={index}>
										{option.attributes.map((attr) => (
											<td
												key={`${attr.attributeTypeId}-${attr.attributeValueId}`}
												className="border p-2 text-center"
											>
												{attributeValues[attr.attributeTypeId]?.find((v) => v.id === attr.attributeValueId)?.value}
											</td>
										))}
										<td className="border p-2 text-center">
											<input
												type="number"
												min="0"
												className="w-24 border px-2 py-1 rounded"
												value={option.quantity}
												onChange={(e) => {
													const qty = parseInt(e.target.value) || 0;
													setVariantOptions((prev) => {
														const newOptions = [...prev];
														newOptions[index].quantity = qty;
														return newOptions;
													});
												}}
											/>
										</td>
										<td className="border p-2 text-center">
											<input
												type="number"
												min={0}
												className="w-24 border px-2 py-1 rounded"
												value={option.additionalPrice}
												onChange={(e) => {
													const additionalPrice = parseInt(e.target.value) || 0;
													setVariantOptions((prev) => {
														const newOptions = [...prev];
														newOptions[index].additionalPrice = additionalPrice;
														return newOptions;
													});
												}}
											/>
										</td>
									</tr>
								))}
							</tbody>
						</table>
					</div>
				)}

				<div className="flex justify-end space-x-3 mt-6">
					<Button
						size="lg"
						variant="outline"
						onButtonClicked={() => navigate(-1)}
					>
						뒤로
					</Button>
					<Button
						size="lg"
						onButtonClicked={handleSave}
						disabled={isSaving}
					>
						{isSaving ? <SpinnerMedium /> : '저장'}
					</Button>
				</div>
			</div>
		</Card>
	);
};

export default ProductQuantityEditorPage;
