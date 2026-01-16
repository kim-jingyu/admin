import authClient from 'apis/auth';
import { AxiosError } from 'axios';
import { SERVER_DOMAIN } from 'common/config';
import { DEFAULT_LOCALE } from 'common/constant';
import { URI } from 'common/path';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import QuillEditorWithImageUploader from 'components/Form/Editor/Quill/WithImageUploader';
import { useApproval } from 'contexts/ApprovalContextType';
import { ArrowRightLeft, ClipboardCopy, Copy, FileText, PenLine } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ShortFieldViewer from 'share/Editor/shortFieldViewer';
import ShortWriteForm from 'share/Editor/shortWriteForm';
import QuillEditor from 'share/Quill/editor';
import ProductDetailInformationPage from './ProductDetailInformationPage';
import ProductQuantityPage from './ProductQuantityPage';
import { ProductParamProvider } from 'contexts/ProductParamContext';
import SpinnerMedium from 'components/Spinner/Medium';

type ProductOptionType = {
	optionId: string;
	name: string;
	values: {
		valueId: string;
		value: string;
	}[];
};

interface ManufacturingOption {
	manufacturingOptionId?: number | null;
	title: string;
	description?: string | null;
}

interface TranslatedManufacturingOption {
	manufacturingOptionId: number;
	manufacturingOptionTranslationId: number;
	title: string;
	locale: string;
	description?: string | null;
}

const ProductTranslation = () => {
	const { productId } = useParams();
	const navigate = useNavigate();
	const [productData, setProductData] = useState(null);
	const [translatedFields, setTranslatedFields] = useState([]);
	const [translatedContents, setTranslatedContents] = useState(null);
	const [originalContents, setOriginalContents] = useState(null);
	const [quillEditor, setQuillEditor] = useState(null);
	const [expandedOptions, setExpandedOptions] = useState({}); // 접기/펼치기 상태
	const { isApproval } = useApproval();
	const [categoryList, setCategoryList] = useState([]);
	const [selectedCategory, setSelectedCategory] = useState(null);
	const [isSaving, setIsSaving] = useState(false);
	const [isCompletingReview, setIsCompletingReview] = useState(false);
	const [manufacturingOptions, setManufacturingOptions] = useState<ManufacturingOption[]>([]);
	const [translatedManufacturingOptions, setTranslatedManufacturingOptions] = useState<TranslatedManufacturingOption[]>([]);

	useEffect(() => {
		if (productId) {
			fetchProductData().then(fetchTranslationData); // `fetchProductData`가 완료된 후 실행
		}
	}, [productId]);

	useEffect(() => {
		fetchCategoryList();
	}, []);

	const fetchProductData = async () => {
		try {
			const response = await authClient.get(`/products/productId/${productId}`);
			const product = response.data.data;

			setProductData(product);
			setTranslatedFields([
				{ key: 'name', original: product.name, translatedValue: '' },
				{ key: 'description', original: product.description, translatedValue: '' },
			]);
			setOriginalContents(product.contents);

			const options = product?.manufacturingOptions || [];
			setManufacturingOptions(options);

			setTranslatedManufacturingOptions(
				options.map((opt: any) => ({
					manufacturingOptionId: opt.manufacturingOptionId || '',
					title: '',
					description: '',
					locale: DEFAULT_LOCALE,
				})),
			);

			if (product.category) {
				setSelectedCategory(product.category);
			}
		} catch (error) {
			toast.error('원본 데이터를 불러오는 중 오류가 발생했습니다.');
		}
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

			// 제작 옵션 번역 데이터 처리
			if (translationData.manufacturingOptions && translationData.manufacturingOptions.length > 0) {
				setTranslatedManufacturingOptions((prevOptions) => {
					return prevOptions.map((prevOpt) => {
						const translatedOpt = translationData.manufacturingOptions.find(
							(opt: TranslatedManufacturingOption) => opt.manufacturingOptionId === prevOpt.manufacturingOptionId,
						);
						if (translatedOpt) {
							return {
								manufacturingOptionId: translatedOpt.manufacturingOptionId,
								manufacturingOptionTranslationId: translatedOpt.manufacturingOptionTranslationId,
								title: translatedOpt.title || '',
								description: translatedOpt.description || '',
								locale: translatedOpt.locale || DEFAULT_LOCALE,
							};
						}
						return prevOpt;
					});
				});
			}
		} catch (error) {
			if (error.response?.status === 404) {
				toast.info('번역 데이터가 존재하지 않습니다.');
			} else {
				toast.warn('번역 데이터를 불러오지 못했습니다.');
			}
		}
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
				toast.warn('Contents를 입력해주세요.');
				return;
			}

			const payload = {
				productId: parseInt(productId, 10),
				locale: DEFAULT_LOCALE,
				name: translatedFields.find((field) => field.key === 'name')?.translatedValue,
				description: translatedFields.find((field) => field.key === 'description')?.translatedValue,
				contents: quillEditor?.getContents()?.ops,
				manufacturingOptions: translatedManufacturingOptions.map((option) => ({
					manufacturingOptionId: option.manufacturingOptionId,
					title: option.title,
					description: option.description,
					locale: option.locale,
				})),
			};

			await authClient.post(`/product-translations`, payload);
			toast.success('번역 내용이 성공적으로 저장되었습니다.');
		} catch (error) {
			toast.error('저장 중 오류가 발생했습니다.');
		} finally {
			setIsSaving(false);
		}
	};

	const onFieldTranslationChanged = (key, value) => {
		setTranslatedFields((prevFields) => prevFields.map((field) => (field.key === key ? { ...field, translatedValue: value || '' } : field)));
	};

	const handleReviewComplete = async () => {
		if (isCompletingReview) return;
		setIsCompletingReview(true);

		try {
			const nameField = translatedFields.find((field) => field.key === 'name');
			const descriptionField = translatedFields.find((field) => field.key === 'description');
			if (nameField?.translatedValue === '') {
				toast.warn('name 상품 번역을 해주세요.');
				return;
			}

			if (descriptionField?.translatedValue === '') {
				toast.warn('description상품 번역을 해주세요.');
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
					if (typeof op.insert === 'string') {
						return op.insert.trim() === '' || op.insert === '\n';
					}
					if (typeof op.insert === 'object' && op.insert !== null) {
						return Object.keys(op.insert).length === 0;
					}
					return false;
				});
			})();

			const translatedContentText = quillEditor
				?.getContents()
				?.ops?.map((op) => op.insert)
				.join('')
				.trim();

			const isTranslatedContentEmpty = !translatedContentText;
			if (!isOriginalContentEmpty && isTranslatedContentEmpty) {
				toast.warn('원본 Contents가 있지만 번역된 Contents가 없습니다.');
				return;
			}

			if (isOriginalContentEmpty && !isTranslatedContentEmpty) {
				toast.warn('원본 Contents가 없어 번역된 Contents가 없어야 합니다.');
				return;
			}

			const payload = {
				productId: parseInt(productId, 10),
				locale: DEFAULT_LOCALE,
				name: translatedFields.find((field) => field.key === 'name')?.translatedValue,
				description: translatedFields.find((field) => field.key === 'description')?.translatedValue,
				contents: quillEditor?.getContents()?.ops,
				manufacturingOptions: translatedManufacturingOptions.map((option) => ({
					manufacturingOptionId: option.manufacturingOptionId,
					title: option.title,
					description: option.description,
					locale: option.locale,
				})),
			};

			await authClient.post(`/products/${productId}/approve`);
			await authClient.post(`/product-translations`, payload);
			toast.success('검수가 완료되었습니다.');
			navigate(-1);
		} catch (error) {
			toast.error('검수 완료 처리 중 오류가 발생했습니다.');
		} finally {
			setIsCompletingReview(false);
		}
	};

	const handleReviewReject = async () => {
		try {
			await authClient.post(`/products/${productId}/reject`);
			toast.success('검수 반려가 완료되었습니다.');
			navigate(-1);
		} catch (error) {
			toast.error('검수 반려 처리 중 오류가 발생했습니다.');
		}
	};

	const onDelete = async (data: any) => {
		try {
			console.log(data);
			const response = await authClient.delete(`/products/${data.id}`);
			toast.success('상품이 성공적으로 삭제되었습니다');
			navigate(-1);
			return response.data.success;
		} catch (error) {
			if (error.status === 400) {
				return toast.warning(`${error.response.data.message}`);
			}
			toast.error('상품 삭제에 실패했습니다');
			return false;
		}
	};

	const fetchCategoryList = async () => {
		try {
			const response = await authClient.get('/categories', { params: { limit: 1000 } });
			setCategoryList(response.data.data.items);
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
			}
		}
	};

	const editCategory = async () => {
		try {
			if (!selectedCategory) {
				toast.warn('카테고리를 선택해주세요.');
				return;
			}
			const response = await authClient.patch(`/products/${productData.productId}/category`, { categoryIdToBe: selectedCategory.categoryId });
			toast.success('카테고리가 변경되었습니다.');
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
			}
			toast.error('카테고리 변경에 실패했습니다.');
		}
	};

	const handleOptionTranslationChange = (index: number, field: 'title' | 'description', value: string, manufacturingOptionId: number) => {
		const newOptions = [...translatedManufacturingOptions];

		newOptions[index] = {
			...newOptions[index],
			[field]: value,
			manufacturingOptionId,
		};

		setTranslatedManufacturingOptions(newOptions);
	};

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
										'상품이 한번도 서비스에 노출되지 않았을때만 삭제가 가능합니다\n정말 삭제하시겠습니까?\n되돌릴 수 없습니다.',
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
										<img
											src={productData.mainImage}
											alt="상품 이미지"
											className="w-32 h-32 object-cover rounded-lg"
										/>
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
													value={selectedCategory?.categoryId || ''}
													onChange={(e) => {
														const category = categoryList.find((cat) => cat.categoryId === Number(e.target.value));
														setSelectedCategory(category || null);
													}}
												>
													<option value="">카테고리 선택</option>
													{categoryList.map((cat) => (
														<option
															key={cat.categoryId}
															value={cat.categoryId}
														>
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
										<a
											key={index}
											href={image.url}
											target="_blank"
											rel="noopener noreferrer"
											className="flex-none"
										>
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

					{/* 상품 번역 */}
					<div className="w-full space-y-6">
						<div className="flex items-center justify-between mb-2 px-1">
							<h2 className="text-lg font-semibold text-gray-800 flex items-center gap-2">
								<ArrowRightLeft className="size-5 text-blue-500" />
								다국어 번역 관리
							</h2>
							<span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">한국어 / 일본어</span>
						</div>

						<div className="grid lg:grid-cols-2 gap-6 h-full">
							<div className="flex flex-col h-full">
								<div className="flex items-center gap-2 mb-3 text-gray-600 px-1">
									<FileText className="size-4" />
									<h3 className="font-bold text-base">상품 원본</h3>
								</div>

								<Card>
									<div className="p-6 space-y-6">
										<div className="space-y-4">
											{translatedFields.map((field) => (
												<div
													key={field.key}
													className="bg-white p-3 rounded border border-gray-200/60"
												>
													<ShortFieldViewer
														value={field.original}
														field={field.key}
														withPapago={true}
													/>
												</div>
											))}
										</div>

										<hr className="border-gray-200 border-dashed" />

										<div>
											<h4 className="text-sm font-semibold text-gray-500 mb-2 flex items-center gap-1">상세 내용 (Contents)</h4>
											<div className="bg-white rounded-md border border-gray-200 overflow-hidden opacity-90 grayscale-[0.3]">
												<QuillEditor
													uid="original"
													readOnly={true}
													initialContents={originalContents}
													withPapago={true}
												/>
											</div>
										</div>
									</div>
								</Card>
							</div>

							<div className="flex flex-col h-full">
								<div className="flex items-center gap-2 mb-3 text-blue-600 px-1">
									<PenLine className="size-4" />
									<h3 className="font-bold text-base">번역 입력</h3>
								</div>

								<Card>
									<div className="p-6 space-y-6">
										<div className="space-y-4">
											{translatedFields.map((field) => (
												<ShortWriteForm
													key={field.key}
													value={field.translatedValue}
													field={field.key}
													placeholder={`${field.key} 번역을 입력하세요...`}
													showFieldLabel={true} // 컴포넌트 내부 디자인에 따라 조정
													onDataChanged={(val) => onFieldTranslationChanged(field.key, val[field.key])}
												/>
											))}
										</div>

										<hr className="border-gray-100" />

										{/* 에디터 영역 */}
										<div>
											<div className="flex items-center justify-between mb-2">
												<h4 className="text-sm font-semibold text-gray-700">상세 내용 번역</h4>

												{/* 원본 가져오기 버튼 스타일링 */}
												<button
													type="button"
													onClick={() => {
														setTranslatedContents(originalContents);
														if (quillEditor && typeof quillEditor.setContents === 'function') {
															quillEditor.setContents(originalContents);
														}
													}}
													className="group flex items-center gap-1.5 px-2 py-1 text-xs font-medium text-gray-500 bg-gray-50 hover:bg-blue-50 hover:text-blue-600 rounded border border-gray-200 transition-colors"
												>
													<Copy className="size-3 group-hover:scale-110 transition-transform" />
													<span>원본 복사하기</span>
												</button>
											</div>

											<div className="prose-editor-wrapper min-h-[200px]">
												<QuillEditorWithImageUploader
													placeholder="번역된 상세 내용을 입력해주세요..."
													initialContents={translatedContents}
													onChange={setTranslatedContents}
													onQuillReady={setQuillEditor}
													domain={SERVER_DOMAIN}
												/>
											</div>
										</div>
									</div>
								</Card>
							</div>
						</div>
					</div>

					<div className="col-span-2 my-4 border-t border-gray-200" />

					<div className="col-span-2 grid lg:grid-cols-2 gap-6">
						<div>
							<div className="flex items-center gap-2 mb-3 text-gray-600 px-1">
								<h3 className="font-bold text-base">제작 옵션 원본 ({manufacturingOptions.length})</h3>
							</div>
							<Card>
								<div className="p-6 space-y-6">
									{manufacturingOptions.length === 0 ? (
										<p className="text-sm text-gray-400 text-center py-4">제작 옵션이 없습니다.</p>
									) : (
										manufacturingOptions.map((opt, idx) => (
											<div
												key={opt.manufacturingOptionId || idx}
												className="bg-white p-4 rounded border border-gray-200/60 shadow-sm"
											>
												<div className="mb-3 border-b border-gray-100 pb-2">
													<span className="text-xs font-bold text-gray-400 uppercase">Option {idx + 1}</span>
												</div>

												<div className="space-y-3">
													<div>
														<ShortFieldViewer
															value={opt.title}
															field={`opt_${idx}_title`}
															label={'옵션명'}
															withPapago={true}
														/>
													</div>
													<div>
														<ShortFieldViewer
															value={opt.description}
															field={`opt_${idx}_desc`}
															label={'설명'}
															withPapago={true}
														/>
													</div>
												</div>
											</div>
										))
									)}
								</div>
							</Card>
						</div>
						<div>
							<div className="flex items-center gap-2 mb-3 text-blue-600 px-1">
								<h3 className="font-bold text-base">제작 옵션 번역 입력</h3>
							</div>
							<Card>
								<div className="p-6 space-y-6">
									{translatedManufacturingOptions.length === 0 ? (
										<p className="text-sm text-gray-400 text-center py-4">번역할 옵션이 없습니다.</p>
									) : (
										translatedManufacturingOptions.map((transOpt, idx) => {
											const manufacturingOptionId = manufacturingOptions[idx]?.manufacturingOptionId;

											return (
												<div
													key={manufacturingOptionId || idx}
													className="p-4 rounded border border-blue-100 bg-blue-50/30"
												>
													<div className="space-y-4">
														<ShortWriteForm
															value={transOpt.title}
															field={`opt_trans_${idx}_title`}
															label={'옵션명'}
															placeholder={`(원본: ${manufacturingOptions[idx]?.title})`}
															showFieldLabel={true}
															onDataChanged={(val) =>
																handleOptionTranslationChange(
																	idx,
																	'title',
																	val[`opt_trans_${idx}_title`],
																	manufacturingOptionId,
																)
															}
														/>
														<ShortWriteForm
															value={transOpt.description}
															field={`opt_trans_${idx}_desc`}
															label={'설명'}
															placeholder={`(원본: ${manufacturingOptions[idx]?.description})`}
															showFieldLabel={true}
															onDataChanged={(val) =>
																handleOptionTranslationChange(
																	idx,
																	'description',
																	val[`opt_trans_${idx}_desc`],
																	manufacturingOptionId,
																)
															}
														/>
													</div>
												</div>
											);
										})
									)}
								</div>
							</Card>
						</div>
					</div>

					{/* 저장 버튼 */}
					<div className="flex justify-end space-x-2">
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
						<Button
							onButtonClicked={async () => {
								const confirmed = window.confirm(
									'상품이 한번도 서비스에 노출되지 않았을때만 삭제가 가능합니다\n정말 삭제하시겠습니까?\n되돌릴 수 없습니다.',
								);
								if (confirmed) {
									await onDelete(productData); // 실제 삭제 함수 호출
								}
							}}
						>
							상품삭제
						</Button>
						<Button
							onButtonClicked={handleSave}
							disabled={isSaving}
						>
							{isSaving ? <SpinnerMedium /> : '저장'}
						</Button>
						{!isApproval && (
							<Button
								onButtonClicked={handleReviewComplete}
								disabled={isCompletingReview}
							>
								{isCompletingReview ? <SpinnerMedium /> : '검수 완료'}
							</Button>
						)}
						{!isApproval && <Button onButtonClicked={handleReviewReject}>검수 반려</Button>}
					</div>
				</div>
			</Card>
		</div>
	);
};

export default ProductTranslation;
