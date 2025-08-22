import authClient from "apis/auth";
import { AxiosError } from "axios";
import { SERVER_DOMAIN } from "common/config";
import { DEFAULT_LOCALE } from "common/constant";
import { URI } from "common/path";
import Card from "components/Card";
import Button from "components/Form/Button";
import QuillEditorWithImageUploader from "components/Form/Editor/Quill/WithImageUploader";
import { useApproval } from "contexts/ApprovalContextType";
import { ClipboardCopy } from "lucide-react";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ShortFieldViewer from "share/Editor/shortFieldViewer";
import ShortWriteForm from "share/Editor/shortWriteForm";
import QuillEditor from "share/Quill/editor";
import ProductDetailInformationPage from "./ProductDetailInformationPage";
import ProductQuantityPage from "./ProductQuantityPage";
import { ProductParamProvider } from "contexts/ProductParamContext";
import SpinnerMedium from "components/Spinner/Medium";

type ProductOptionType = {
	optionId: string;
	name: string;
	values: {
		valueId: string;
		value: string;
	}[];
};

const ProductTranslation = () => {
	const { productId } = useParams();
	const navigate = useNavigate();
	const [productData, setProductData] = useState(null);
	const [translatedFields, setTranslatedFields] = useState([]);
	const [translatedOptions, setTranslatedOptions] = useState([]);
	const [translatedContents, setTranslatedContents] = useState(null);
	const [originalContents, setOriginalContents] = useState(null);
	const [quillEditor, setQuillEditor] = useState(null);
	const [expandedOptions, setExpandedOptions] = useState({}); // 접기/펼치기 상태
	const { isApproval } = useApproval();
	const [categoryList, setCategoryList] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [isSaving, setIsSaving] = useState(false);
	const [isCompletingReview, setIsCompletingReview] = useState(false);

	useEffect(() => {
		if (productId) {
			fetchProductData().then(fetchTranslationData); // `fetchProductData`가 완료된 후 실행
		}
	}, [productId]);

	useEffect(() => {
		fetchCategoryList();
	}, [])

	const fetchProductData = async () => {
		try {
			const response = await authClient.get(`/products/productId/${productId}`);
			const product = response.data.data;

			setProductData(product);
			setTranslatedFields([
				{ key: "name", original: product.name, translatedValue: "" },
				{ key: "description", original: product.description, translatedValue: "" },
			]);
			setOriginalContents(product.contents);
			processProductOptions(product.options);

			if (product.category) {
				setSelectedCategory(product.category);
			}
		} catch (error) {
			toast.error("원본 데이터를 불러오는 중 오류가 발생했습니다.");
		}
	};

	const processProductOptions = (options?: ProductOptionType[]) => {
		if (!options || options.length === 0) return;
		const translatedOptions = options.map((option) => ({
			optionId: option.optionId,
			name: option.name,
			translatedName: "",
			values: option.values.map((value) => ({
				valueId: value.valueId,
				value: value.value,
				translatedValue: "",
			})),
		}));
		setTranslatedOptions(translatedOptions);
		const defaultExpandedState = translatedOptions.reduce((acc, option) => {
			acc[option.optionId] = true;
			return acc;
		}, {} as Record<string, boolean>);

		setExpandedOptions(defaultExpandedState);
	};

	const fetchTranslationData = async () => {
		try {
			const response = await authClient.get(`/product-translations/${productId}/${DEFAULT_LOCALE}`);
			const translationData = response.data.data;
			setTranslatedFields((prevFields) => {
				return prevFields.map((field) => ({
					...field,
					translatedValue: translationData.product?.[field.key] || field.translatedValue, // 기존 값 유지
				}));
			});
			setTranslatedContents(translationData.product.contents || null);
			combineOptionsWithTranslations(translationData.options);
		} catch (error) {
			if (error.response?.status === 404) {
				toast.info("번역 데이터가 존재하지 않습니다.");
			} else {
				toast.warn("번역 데이터를 불러오지 못했습니다.");
			}
		}
	};

	const combineOptionsWithTranslations = (translatedOptions) => {
		setTranslatedOptions((prevOptions) =>
			prevOptions.map((option) => {
				const translatedOption = translatedOptions.find((tOption) => tOption.optionId === option.optionId);

				return {
					...option,
					translatedName: translatedOption?.translatedName || "",
					values: option.values.map((value) => {
						const translatedValue = translatedOption?.values.find((tValue) => tValue.valueId === value.valueId);

						return {
							...value,
							translatedValue: translatedValue?.translatedValue || "",
						};
					}),
				};
			}),
		);
	};

	const toggleOption = (optionId) => {
		setExpandedOptions((prev) => ({
			...prev,
			[optionId]: !prev[optionId],
		}));
	};

	const handleSave = async () => {
		if (isSaving) return;
		setIsSaving(true);
		
		// API 호출
		try {
			// 필드 값 검증
			const missingField = translatedFields.find((field) => !field.translatedValue?.trim());
			if (missingField) {
				toast.warn(`"${missingField.key}" 항목을 입력해주세요.`);
				return;
			}
	
			// contents 값 검증
			if (!quillEditor?.getContents()?.ops?.length) {
				toast.warn("Contents를 입력해주세요.");
				return;
			}
	
			// 옵션 값 검증
			const incompleteOption = translatedOptions.find(
				(option) => !option.translatedName?.trim() || option.values.some((value) => !value.translatedValue?.trim()),
			);
	
			if (incompleteOption) {
				toast.warn(`"${incompleteOption.name}" 옵션 또는 그 값들 중 번역되지 않은 항목이 있습니다.`);
				return;
			}
	
			// 페이로드 생성
			const payload = {
				productId: parseInt(productId, 10),
				locale: DEFAULT_LOCALE,
				name: translatedFields.find((field) => field.key === "name")?.translatedValue,
				description: translatedFields.find((field) => field.key === "description")?.translatedValue,
				contents: quillEditor?.getContents()?.ops,
				options: translatedOptions.map((option) => ({
					optionId: option.optionId,
					name: option.translatedName,
					values: option.values.map((value) => ({
						valueId: value.valueId,
						value: value.translatedValue,
					})),
				})),
			};

			await authClient.post(`/product-translations`, payload);
			toast.success("번역 내용이 성공적으로 저장되었습니다.");
		} catch (error) {
			toast.error("저장 중 오류가 발생했습니다.");
		} finally {
			setIsSaving(false);
		}
	};

	const onFieldTranslationChanged = (key, value) => {
		setTranslatedFields((prevFields) => prevFields.map((field) => (field.key === key ? { ...field, translatedValue: value || "" } : field)));
	};

	const onOptionTranslationChanged = (optionId, field, value) => {
		setTranslatedOptions((prevOptions) => prevOptions.map((option) => (option.optionId === optionId ? { ...option, [field]: value } : option)));
	};

	const onOptionValueTranslationChanged = (optionId, valueId, value) => {
		setTranslatedOptions((prevOptions) =>
			prevOptions.map((option) =>
				option.optionId === optionId
					? {
							...option,
							values: option.values.map((val) => (val.valueId === valueId ? { ...val, translatedValue: value } : val)),
					  }
					: option,
			),
		);
	};

	const handleReviewComplete = async () => {
		if (isCompletingReview) return;
		setIsCompletingReview(true);

		try {
			const nameField = translatedFields.find((field) => field.key === "name");
			const descriptionField = translatedFields.find((field) => field.key === "description");
			if (nameField?.translatedValue === "") {
				toast.warn("name 상품 번역을 해주세요.");
				return;
			}
	
			if (descriptionField?.translatedValue === "") {
				toast.warn("description상품 번역을 해주세요.");
				return;
			}
	
			const getOpsArray = (contents) => {
				if (Array.isArray(contents)) return contents;
				if (contents?.ops && Array.isArray(contents.ops)) return contents.ops;
				return [];
			};
			const isOriginalContentEmpty = (() => {
				const ops = getOpsArray(originalContents);
				return ops.every((op) => {
					if (!op.insert) return true;
					if (typeof op.insert === "string") {
						return op.insert.trim() === "" || op.insert === "\n";
					}
					if (typeof op.insert === "object" && op.insert !== null) {
						return Object.keys(op.insert).length === 0;
					}
					return false;
				});
			})();
	
			const translatedContentText = quillEditor
				?.getContents()
				?.ops?.map((op) => op.insert)
				.join("")
				.trim();
	
			const isTranslatedContentEmpty = !translatedContentText;
			if (!isOriginalContentEmpty && isTranslatedContentEmpty) {
				toast.warn("원본 Contents가 있지만 번역된 Contents가 없습니다.");
				return;
			}
	
			if (isOriginalContentEmpty && !isTranslatedContentEmpty) {
				toast.warn("원본 Contents가 없어 번역된 Contents가 없어야 합니다.");
				return;
			}

			const payload = {
				productId: parseInt(productId, 10),
				locale: DEFAULT_LOCALE,
				name: translatedFields.find((field) => field.key === "name")?.translatedValue,
				description: translatedFields.find((field) => field.key === "description")?.translatedValue,
				contents: quillEditor?.getContents()?.ops,
				options: translatedOptions.map((option) => ({
					optionId: option.optionId,
					name: option.translatedName,
					values: option.values.map((value) => ({
						valueId: value.valueId,
						value: value.translatedValue,
					})),
				})),
			};

			await authClient.post(`/products/${productId}/approve`);
			await authClient.post(`/product-translations`, payload);
			toast.success("검수가 완료되었습니다.");
			navigate(-1);
		} catch (error) {
			toast.error("검수 완료 처리 중 오류가 발생했습니다.");
		} finally {
			setIsCompletingReview(false);
		}
	};

	const handleReviewReject = async () => {
		try {
			await authClient.post(`/products/${productId}/reject`);
			toast.success("검수 반려가 완료되었습니다.");
			navigate(-1);
		} catch (error) {
			toast.error("검수 반려 처리 중 오류가 발생했습니다.");
		}
	};

	const onDelete = async (data: any) => {
		try {
			console.log(data);
			const response = await authClient.delete(`/products/${data.id}`);
			toast.success("상품이 성공적으로 삭제되었습니다");
			navigate(-1);
			return response.data.success;
		} catch (error) {
			if (error.status === 400) {
				return toast.warning(`${error.response.data.message}`);
			}
			toast.error("상품 삭제에 실패했습니다");
			return false;
		}
	};

	const fetchCategoryList = async () => {
		try {
			const response = await authClient.get('/categories', { params: { limit: 1000 }});			
			setCategoryList(response.data.data.items);
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
			}
		}
	}

	const editCategory = async () => {
		try {
			if (!selectedCategory) {
				toast.warn("카테고리를 선택해주세요.");
				return;
			}
			const response = await authClient.patch(`/products/${productData.productId}/category`, { categoryIdToBe: selectedCategory.categoryId });
			toast.success("카테고리가 변경되었습니다.");
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
			}
			toast.error("카테고리 변경에 실패했습니다.");
		}
	}

	return (
		<div className="p-4">
			<Card>
				<div className="p-2 flex flex-col space-y-4">
					{/* 상품 상세 정보 */}
					<div className="w-full mb-6">
						<div className="flex justify-end space-x-2">
							<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
							<Button
								onButtonClicked={async () => {
									const confirmed = window.confirm(
										"상품이 한번도 서비스에 노출되지 않았을때만 삭제가 가능합니다\n정말 삭제하시겠습니까?\n되돌릴 수 없습니다.",
									);
									if (confirmed) {
										await onDelete(productData); // 실제 삭제 함수 호출
									}
								}}
							>
								상품삭제
							</Button>
							<Button onButtonClicked={handleSave}>저장</Button>
							{!isApproval && <Button onButtonClicked={handleReviewComplete}>검수 완료</Button>}
							{!isApproval && <Button onButtonClicked={handleReviewReject}>검수 반려</Button>}
						</div>
						<div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
							<div className="space-y-4">
								<div className="flex items-center space-x-4">
									{productData?.mainImage && (
										<img src={productData.mainImage} alt="상품 이미지" className="w-32 h-32 object-cover rounded-lg" />
									)}
									<div className="flex-1">
										<div className="grid grid-cols-2 gap-2 text-sm">
											<div className="text-gray-500">상품 ID</div>
											<div>{`${productData?.id} (${productData?.productId})`}</div>
											<div className="text-gray-500">버전</div>
											<div>{productData?.version}</div>
											<div className="text-gray-500">판매자</div>
											<div>
												{productData?.seller?.name} (ID: {productData?.seller?.sellerId})
											</div>
											<div className="text-gray-500">카테고리</div>
											<div className="flex items-center space-x-2">
												<select
													className="border border-gray-300 rounded-md px-2 pr-8 py-1.5 text-sm w-48 truncate
															focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition"
													value={selectedCategory?.categoryId || ""}
													onChange={(e) => {
														const category = categoryList.find(
															(cat) => cat.categoryId === Number(e.target.value)
														);
														setSelectedCategory(category || null);
													}}
												>
													<option value="">카테고리 선택</option>
													{categoryList.map((cat) => (
														<option key={cat.categoryId} value={cat.categoryId}>
															{cat.name} (ID: {cat.categoryId})
														</option>
													))}
												</select>
												<Button onButtonClicked={editCategory}>변경</Button>
											</div>
										</div>
									</div>
								</div>
							</div>
							<div className="grid grid-cols-3 gap-4 p-4 bg-gray-50 rounded-lg">
								<div>
									<div className="text-sm text-gray-500">정상가</div>
									<div className="text-lg font-semibold">{Number(productData?.price).toLocaleString()}엔</div>
								</div>
								<div>
									<div className="text-sm text-gray-500">할인금액</div>
									<div className="text-lg font-semibold text-red-600">{Number(productData?.discountAmount).toLocaleString()}엔</div>
								</div>
								<div>
									<div className="text-sm text-gray-500">재고</div>
									<div className="text-lg font-semibold">{Number(productData?.quantity).toLocaleString()}개</div>
								</div>
							</div>
						</div>
						{productData?.images && productData.images.length > 0 && (
							<div className="mt-4">
								<div className="flex overflow-x-auto space-x-4 pb-4">
									{productData.images.map((image, index: number) => (
										<a key={index} href={image.url} target="_blank" rel="noopener noreferrer" className="flex-none">
											<img
												src={image.url}
												alt={`상품 이미지 ${index + 1}`}
												className="w-48 h-48 object-cover rounded-lg hover:opacity-90 transition-opacity"
											/>
										</a>
									))}
								</div>
							</div>
						)}
					</div>

					<ProductDetailInformationPage productId={Number(productId)} />
					<ProductParamProvider value={{ status: "ON_SALE" }} key="quantity-information">
						<ProductQuantityPage />
					</ProductParamProvider>

					{/* 상품 번역 */}
					<div className="grid lg:grid-cols-2 gap-4">
						<div>
							<h2 className="text-xl font-bold">상품 원본</h2>
							<Card>
								<div className="p-2">
									{translatedFields.map((field) => (
										<ShortFieldViewer key={field.key} value={field.original} field={field.key} withPapago={true} />
									))}
									<h2 className="font-semibold text-sm">contents</h2>
									<QuillEditor uid="original" readOnly={true} initialContents={originalContents} withPapago={true} />
								</div>
							</Card>
						</div>
						<div>
							<h2 className="text-xl font-bold">상품 번역</h2>
							<Card>
								<div className="p-2">
									{translatedFields.map((field) => (
										<ShortWriteForm
											key={field.key}
											value={field.translatedValue}
											field={field.key}
											placeholder={field.original}
											showFieldLabel={true}
											onDataChanged={(val) => onFieldTranslationChanged(field.key, val[field.key])}
										/>
									))}
									<div className="flex items-center space-x-2">
										<h2 className="font-semibold text-sm">contents</h2>
										<ClipboardCopy
											className="size-4 cursor-pointer"
											onClick={() => {
												setTranslatedContents(originalContents);
												if (quillEditor && typeof quillEditor.setContents === "function") {
													quillEditor.setContents(originalContents);
												}
											}}
										/>
									</div>
									<QuillEditorWithImageUploader
										placeholder="Enter product details..."
										initialContents={translatedContents}
										onChange={setTranslatedContents}
										onQuillReady={setQuillEditor}
										domain={SERVER_DOMAIN}
									/>
								</div>
							</Card>
						</div>
					</div>

					{/* 옵션 번역 */}
					{/* <div>
						<h2 className="text-xl font-bold">옵션 번역</h2>
						{translatedOptions.map((option) => (
							<Card key={option.optionId}>
								<div className="p-2">
									<div className="flex items-center space-x-4">
										<button
											onClick={() => toggleOption(option.optionId)}
											className="text-lg font-bold w-8 h-8 flex items-center justify-center bg-gray-200 rounded-full">
											{expandedOptions[option.optionId] ? "-" : "+"}
										</button>
										<span className="text-sm text-gray-500 w-10 truncate">{option.name}</span>
										<ShortWriteForm
											field={`option-${option.optionId}`}
											value={option.translatedName}
											placeholder="번역된 옵션 이름"
											onDataChanged={(val) =>
												onOptionTranslationChanged(option.optionId, "translatedName", val[`option-${option.optionId}`])
											}
										/>
									</div>
									{expandedOptions[option.optionId] &&
										option.values.map((value) => (
											<div key={value.valueId} className="pl-8 flex items-center space-x-4">
												<span className="text-sm text-gray-500 w-10 truncate">{value.value}</span>
												<ShortWriteForm
													field={`value-${value.valueId}`}
													value={value.translatedValue}
													placeholder="번역된 옵션 값"
													onDataChanged={(val) =>
														onOptionValueTranslationChanged(option.optionId, value.valueId, val[`value-${value.valueId}`])
													}
												/>
											</div>
										))}
								</div>
							</Card>
						))}
					</div> */}

					{/* 저장 버튼 */}
					<div className="flex justify-end space-x-2">
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
						<Button
							onButtonClicked={async () => {
								const confirmed = window.confirm(
									"상품이 한번도 서비스에 노출되지 않았을때만 삭제가 가능합니다\n정말 삭제하시겠습니까?\n되돌릴 수 없습니다.",
								);
								if (confirmed) {
									await onDelete(productData); // 실제 삭제 함수 호출
								}
							}}
						>
							상품삭제
						</Button>
						<Button onButtonClicked={handleSave} disabled={isSaving}>
							{isSaving ? <SpinnerMedium /> : '저장'}
						</Button>
						{!isApproval && <Button onButtonClicked={handleReviewComplete} disabled={isCompletingReview}>
							{isCompletingReview ? <SpinnerMedium /> : '검수 완료'}
						</Button>}
						{!isApproval && <Button onButtonClicked={handleReviewReject}>검수 반려</Button>}
					</div>
				</div>
			</Card>
		</div>
	);
};

export default ProductTranslation;
