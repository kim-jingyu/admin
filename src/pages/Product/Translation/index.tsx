import authClient from 'apis/axios/auth';
import { AxiosError, HttpStatusCode } from 'axios';
import { CDN_URL, SERVER_DOMAIN } from 'common/config';
import { DEFAULT_LOCALE } from 'common/constant';
import Card from 'components/Card';
import Button from 'components/Form/Button';
import QuillEditorWithImageUploader from 'components/Form/Editor/Quill/WithImageUploader';
import { useApproval } from 'contexts/ApprovalContextType';
import { ArrowRightLeft, Copy, FileText, PenLine } from 'lucide-react';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import ShortFieldViewer from 'share/Editor/shortFieldViewer';
import ShortWriteForm from 'share/Editor/shortWriteForm';
import QuillEditor from 'share/Quill/editor';
import ProductDetailInformationPage from './ProductDetailInformationPage';
import SpinnerMedium from 'components/Spinner/Medium';
import Modal from '../../../components/Modal';
import { getImageUrl } from '../../../utils/image.util';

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

enum ProductUpdateStatus {
	CHANGED = 'CHANGED',
	DELETED = 'DELETED',
}

const mapProductUpdateStatus: Record<ProductUpdateStatus, string> = {
	[ProductUpdateStatus.CHANGED]: '수정됨',
	[ProductUpdateStatus.DELETED]: '삭제됨',
};

interface DetectedUpdateData {
	name: ProductUpdateStatus | null;
	description: ProductUpdateStatus | null;
	contents: ProductUpdateStatus | null;
	price: ProductUpdateStatus | null;
	discountAmount: ProductUpdateStatus | null;
	images: ProductUpdateStatus | null;
	attributes: ProductUpdateStatus | null;
	manufacturingOptions: ProductUpdateStatus | null;
	discountStartDate: ProductUpdateStatus | null;
	discountEndDate: ProductUpdateStatus | null;
}

const INITIAL_DETECTED_UPDATE_DATA: DetectedUpdateData = {
	name: null,
	description: null,
	contents: null,
	price: null,
	discountAmount: null,
	images: null,
	attributes: null,
	manufacturingOptions: null,
	discountStartDate: null,
	discountEndDate: null,
};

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
	const [detectedUpdateData, setDetectedUpdateData] = useState<DetectedUpdateData>(INITIAL_DETECTED_UPDATE_DATA);
	const [rejectReasonModal, setRejectReasonModal] = useState<boolean>(false);
	const [rejectReason, setRejectReason] = useState<string>('');

	useEffect(() => {
		if (productId) {
			fetchProductData().then(fetchTranslationData); // `fetchProductData`가 완료된 후 실행
		}
	}, [productId]);

	useEffect(() => {
		fetchCategoryList();
	}, []);

	const getContents = (contents) => {
		return contents.map((opt: any) => {
			if (opt.insert && typeof opt.insert === 'object' && opt.insert.image) {
				return {
					...opt,
					insert: {
						...opt.insert,
						image: getImageUrl(opt.insert.image),
					},
				};
			}
			return opt;
		});
	};

	const getContentsForSave = (ops) => {
		return ops?.map((opt: any) => {
			if (opt.insert && typeof opt.insert === 'object' && opt.insert.image) {
				const currentUrl: string = opt.insert.image;

				const relativeUrl = currentUrl.startsWith(CDN_URL) ? currentUrl.replace(CDN_URL, '') : currentUrl;

				return {
					...opt,
					insert: {
						...opt.insert,
						image: relativeUrl,
					},
				};
			}
			return opt;
		});
	};

	const fetchProductData = async () => {
		try {
			const response = await authClient.get(`/products/productId/${productId}`);
			const product = response.data.data;

			product.contents = getContents(product.contents || []);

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

			if (product.productUpdateDetection) {
				setDetectedUpdateData(product.productUpdateDetection);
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

			const formattedContents = getContents(translationData.product.contents || []);

			setTranslatedContents(formattedContents || null);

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
			const ops = quillEditor?.getContents()?.ops;

			if (!ops?.length) {
				toast.warn('Contents를 입력해주세요.');
				return;
			}

			const payload = {
				productId: parseInt(productId, 10),
				locale: DEFAULT_LOCALE,
				name: translatedFields.find((field) => field.key === 'name')?.translatedValue,
				description: translatedFields.find((field) => field.key === 'description')?.translatedValue,
				contents: getContentsForSave(ops),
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
		setTranslatedFields((prevFields) =>
			prevFields.map((field) =>
				field.key === key
					? {
							...field,
							translatedValue: value || '',
						}
					: field,
			),
		);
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
				contents: getContentsForSave(quillEditor?.getContents()?.ops),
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
			const response = await authClient.patch(`/products/${productId}/reject`, { rejectReason });

			if (response.status === HttpStatusCode.Ok) {
				toast.success('검수 반려가 완료되었습니다.');
				navigate(-1);
			}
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

	const StatusBadge = ({ status }: { status?: string }) => {
		if (!status) return <span className="text-gray-400 text-sm">-</span>;

		const isChanged = status === 'CHANGED' || status === '수정됨';
		const colorClass = isChanged ? 'bg-amber-100 text-amber-800 border-amber-200' : 'bg-red-100 text-red-800 border-red-200';

		return <span className={`px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>{status}</span>;
	};

	return (
		<div className="p-4">
			<Card>
				<div className="p-2 flex flex-col space-y-4">
					<div className="w-full mb-8 max-w-7xl mx-auto">
						<div className="bg-white p-4 rounded-t-xl border-b border-gray-200 flex flex-col sm:flex-row justify-between items-center gap-4 shadow-sm">
							<h2 className="text-lg font-bold text-gray-800">상품 정보</h2>
							<div className="flex flex-wrap justify-end gap-2">
								<Button
									onButtonClicked={() => navigate(-1)}
									className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
								>
									뒤로가기
								</Button>

								<div className="h-6 w-px bg-gray-300 mx-2 hidden sm:block"></div>

								<Button
									className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
									onButtonClicked={async () => {
										if (
											window.confirm(
												'상품이 한번도 서비스에 노출되지 않았을때만 삭제가 가능합니다\n정말 삭제하시겠습니까?\n되돌릴 수 없습니다.',
											)
										) {
											await onDelete(productData);
										}
									}}
								>
									상품삭제
								</Button>

								{!isApproval && (
									<Button
										className="bg-red-600 text-white hover:bg-red-700"
										onButtonClicked={() => setRejectReasonModal(true)}
									>
										검수 반려
									</Button>
								)}

								{!isApproval && (
									<Button
										className="bg-green-600 text-white hover:bg-green-700"
										onButtonClicked={handleReviewComplete}
									>
										검수 완료
									</Button>
								)}

								<Button
									className="bg-blue-600 text-white hover:bg-blue-700"
									onButtonClicked={handleSave}
								>
									저장
								</Button>
							</div>
						</div>

						<div className="bg-white p-6 rounded-b-xl shadow-sm border border-t-0 border-gray-200 space-y-8">
							<div className="flex flex-col lg:flex-row gap-8">
								<div className="flex-shrink-0">
									{productData?.mainImage ? (
										<div className="relative group">
											<img
												src={getImageUrl(productData.mainImage)}
												alt="Main Product"
												className="w-full lg:w-64 lg:h-64 object-cover rounded-xl border border-gray-100 shadow-sm"
											/>
											<div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-5 transition-all rounded-xl" />
										</div>
									) : (
										<div className="w-full lg:w-64 lg:h-64 bg-gray-100 rounded-xl flex items-center justify-center text-gray-400">
											No Image
										</div>
									)}
								</div>

								<div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6 content-start">
									<div>
										<label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">상품 ID</label>
										<div className="text-gray-900 font-mono text-sm break-all">
											{productData?.id} <span className="text-gray-400">({productData?.productId})</span>
										</div>
									</div>
									<div>
										<label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">판매자</label>
										<div className="text-gray-900 text-sm">
											<span className="font-medium">{productData?.seller?.name}</span>
											<span className="text-gray-400 ml-1 text-xs">(ID: {productData?.seller?.sellerId})</span>
										</div>
									</div>
									<div>
										<label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">버전</label>
										<div className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
											v{productData?.version}
										</div>
									</div>

									<div className="md:col-span-2">
										<label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide mb-1">
											카테고리 설정
										</label>
										<div className="flex items-center gap-2 max-w-md">
											<div className="relative flex-1">
												<select
													className="w-full appearance-none bg-gray-50 border border-gray-300 text-gray-900 text-sm rounded-lg focus:ring-blue-500 focus:border-blue-500 block p-2.5 pr-8 transition-colors bg-none"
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
												<div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-2 text-gray-700">
													<svg
														className="fill-current h-4 w-4"
														xmlns="http://www.w3.org/2000/svg"
														viewBox="0 0 20 20"
													>
														<path d="M9.293 12.95l.707.707L15.657 8l-1.414-1.414L10 10.828 5.757 6.586 4.343 8z" />
													</svg>
												</div>
											</div>
											<Button
												className="shrink-0 px-4 py-2 bg-gray-800 text-white rounded-lg text-sm hover:bg-gray-700"
												onButtonClicked={editCategory}
											>
												변경
											</Button>
										</div>
									</div>
								</div>
							</div>

							<div className="grid grid-cols-3 gap-0 border border-gray-200 rounded-lg overflow-hidden bg-gray-50 divide-x divide-gray-200 text-center">
								<div className="p-4 hover:bg-white transition-colors">
									<div className="text-xs text-gray-500 mb-1">정상가</div>
									<div className="text-xl font-bold text-gray-900">{Number(productData?.price).toLocaleString()}엔</div>
								</div>
								<div className="p-4 hover:bg-white transition-colors">
									<div className="text-xs text-gray-500 mb-1">할인금액</div>
									<div className="text-xl font-bold text-red-600">-{Number(productData?.discountAmount).toLocaleString()}엔</div>
								</div>
								<div className="p-4 hover:bg-white transition-colors">
									<div className="text-xs text-gray-500 mb-1">현재 재고</div>
									<div className="text-xl font-bold text-blue-600">{Number(productData?.quantity).toLocaleString()}개</div>
								</div>
							</div>

							{productData?.images && productData.images.length > 0 && (
								<div>
									<h3 className="text-sm font-semibold text-gray-900 mb-3">상세 이미지 ({productData.images.length})</h3>
									<div className="flex overflow-x-auto gap-3 pb-2 scrollbar-hide">
										{productData.images.map((image, index: number) => (
											<a
												key={index}
												href={getImageUrl(image.url)}
												target="_blank"
												rel="noopener noreferrer"
												className="flex-none group relative w-32 h-32 rounded-lg overflow-hidden border border-gray-200"
											>
												<img
													src={getImageUrl(image.url)}
													alt={`Sub ${index + 1}`}
													className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
												/>
												<div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-colors" />
											</a>
										))}
									</div>
								</div>
							)}

							<hr className="border-gray-100" />

							<div>
								<div className="flex items-center justify-between mb-4">
									<h3 className="text-base font-bold text-gray-900 flex items-center gap-2">
										<span className="w-1.5 h-6 bg-blue-500 rounded-full"></span>
										변경 사항 감지 영역
									</h3>
								</div>

								<div className="bg-gray-50 rounded-lg border border-gray-200 overflow-hidden">
									<div className="grid grid-cols-1 md:grid-cols-2 text-sm">
										{[
											{ label: '상품 이름', key: 'name' },
											{ label: '상품 설명', key: 'description' },
											{ label: '상품 내용', key: 'contents' },
											{ label: '상품 가격', key: 'price' },
											{ label: '할인 금액', key: 'discountAmount' },
											{ label: '할인 시작 일자', key: 'discountStartDate' },
											{ label: '할인 종료 일자', key: 'discountEndDate' },
											{ label: '이미지', key: 'images' },
											{ label: '속성 옵션', key: 'attributes' },
											{ label: '제작 옵션', key: 'manufacturingOptions' },
										].map((item, idx) => (
											<div
												key={item.key}
												className={`p-4 flex items-center justify-between border-b border-gray-100 md:border-r last:border-b-0 ${idx % 2 === 1 ? 'md:border-r-0' : ''} hover:bg-white transition-colors`}
											>
												<span className="text-gray-600 font-medium">{item.label}</span>
												<StatusBadge
													status={
														detectedUpdateData[item.key]
															? mapProductUpdateStatus[detectedUpdateData[item.key]]
															: undefined
													}
												/>
											</div>
										))}
									</div>
								</div>
							</div>

							<ProductDetailInformationPage productId={Number(productId)} />
						</div>
					</div>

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

										<div>
											<div className="flex items-center justify-between mb-2">
												<h4 className="text-sm font-semibold text-gray-700">상세 내용 번역</h4>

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
						{!isApproval && <Button onButtonClicked={() => setRejectReasonModal(true)}>검수 반려</Button>}
					</div>

					{rejectReasonModal && (
						<Modal
							title={'검수 반려 이유 입력'}
							onClose={() => setRejectReasonModal(false)}
						>
							<div className="flex flex-col gap-4 mt-2">
								<label className="text-sm font-medium text-gray-700">반려 사유를 상세히 적어주세요</label>

								<textarea
									className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent transition-all"
									placeholder="반려 사유를 입력해주세요."
									value={rejectReason}
									onChange={(e) => setRejectReason(e.target.value)}
								/>

								<div className="flex justify-end">
									<Button
										onButtonClicked={handleReviewReject}
										className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700 transition-colors"
									>
										검수 반려
									</Button>
								</div>
							</div>
						</Modal>
					)}
				</div>
			</Card>
		</div>
	);
};

export default ProductTranslation;
