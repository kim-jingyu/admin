import React, { useCallback, useEffect, useState } from 'react';
import { useAutoResizeTextarea } from 'hooks/useAutoResizeTextarea';
import { useNavigate, useParams } from 'react-router-dom';
import Card from '../../../components/Card';
import PageTitle from '../../../components/Title/Page';
import authClient from '../../../apis/axios/auth';
import { AxiosError } from 'axios';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../../constants/constant';
import { getImageUrl } from '../../../utils/image.util';
import { MinusCircleIcon } from '@heroicons/react/24/outline';

interface CreatePreSaleProductRequest {
	productAutoId: number | '';
	startDate: string;
	endDate: string;
	scheduledShipmentDate: string;
	discountPrice: string;
	bannerImageUrl: string;
}

export interface ProductSearchResult {
	id: number;
	productId: number;
	name: string;
	description: string;

	mainImage: string | null;
	images?: { url: string }[];

	price: number;
	discountAmount: number;
	quantity: number;

	salesCount: number;
	sortOrder: number;
	version: number;

	status: string;
	isDisplayed: boolean;
	isLatest: boolean;
	isSoldOut: boolean;
	rejectionReason: string | null;

	createdAt: string;
	updatedAt: string;
	approvedAt: string | null;
	translatedAt: string | null;

	attributeCombinations: any[];
	contents: any[];
}

const PreSaleProductEditorPage = () => {
	const { preSaleProductId } = useParams();
	const navigate = useNavigate();
	const isEditMode = !!preSaleProductId;
	const saleProductId = Number(preSaleProductId);

	const [formData, setFormData] = useState<CreatePreSaleProductRequest>({
		productAutoId: '',
		startDate: '',
		endDate: '',
		scheduledShipmentDate: '',
		discountPrice: '',
		bannerImageUrl: '',
	});

	const [bannerImageInputKey, setBannerImageInputKey] = useState(0);

	const [query, setQuery] = useState('');
	const [results, setResults] = useState<ProductSearchResult[]>([]);
	const [isSearching, setIsSearching] = useState(false);
	const [hasMore, setHasMore] = useState(false);
	const [page, setPage] = useState(1);

	const [selectedProduct, setSelectedProduct] = useState<ProductSearchResult | null>(null);
	const scheduledShipmentDateRef = useAutoResizeTextarea(formData.scheduledShipmentDate);

	const fetchOne = useCallback(async () => {
		try {
			const response = await authClient.get(`/pre-sale-products/${preSaleProductId}`);
			const item = response.data.data;
			setFormData({
				productAutoId: item.product.id,
				startDate: item.startDate,
				endDate: item.endDate,
				scheduledShipmentDate: item.scheduledShipmentDate,
				discountPrice: item.discountPrice,
				bannerImageUrl: item.bannerImageUrl,
			});
			setSelectedProduct(item.product);
		} catch (e) {
			if (e instanceof AxiosError) {
				toast.error(e.message);
				console.error(e.stack);
			}
		}
	}, [preSaleProductId]);

	useEffect(() => {
		if (isEditMode) {
			void fetchOne();
		}
	}, [isEditMode, fetchOne]);

	const handleBannerImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'preSaleProduct'))[0];
			if (uploadedUrl) {
				setFormData((prev) => ({ ...prev, bannerImageUrl: uploadedUrl }));
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.message);
			}
		}
	};

	const handleBannerImageDelete = () => {
		setFormData((prev) => ({ ...prev, bannerImageUrl: '' }));
		// 같은 파일을 다시 선택했을 때 onChange가 트리거되지 않는 경우를 방지
		setBannerImageInputKey((prev) => prev + 1);
	};

	const handleSearch = async (nextPage: number = 1) => {
		if (!query) return;

		setIsSearching(true);
		setPage(nextPage);

		setTimeout(async () => {
			const ret = await authClient.get('/products/search', { params: { page: nextPage, limit: 10, query } });
			const data = ret?.data?.data;

			const items: ProductSearchResult[] = data?.items.map((item: any) => ({
				...item,
				price: Number(item.price),
				discountAmount: Number(item.discountAmount),
				quantity: Number(item.quantity),
			}));

			if (nextPage === 1) {
				setResults(items);
			} else {
				setResults((prev) => [...prev, ...items]);
			}

			setHasMore(nextPage < 3);
			setIsSearching(false);
		}, 500);
	};

	const handleSelectProduct = (product: ProductSearchResult) => {
		setSelectedProduct(product);
		setFormData((prev) => ({ ...prev, productAutoId: product.id }));
		setResults([]);
		setQuery('');
	};

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setFormData((prev) => ({ ...prev, [name]: value }));
	};

	const getValidationError = (): string | null => {
		if (!formData.productAutoId) return '상품을 선택해주세요.';
		const startDate = (formData.startDate ?? '').toString().trim();
		const endDate = (formData.endDate ?? '').toString().trim();
		const scheduledShipmentDate = (formData.scheduledShipmentDate ?? '').toString().trim();
		const discountPriceStr = (formData.discountPrice ?? '').toString().trim();
		if (!startDate) return '예약 시작일을 입력해주세요.';
		if (!endDate) return '예약 종료일을 입력해주세요.';
		if (!scheduledShipmentDate) return '배송 예정일 문구를 입력해주세요.';
		if (!discountPriceStr) return '예약 판매 할인가를 입력해주세요.';
		const discountPrice = Number(discountPriceStr);
		if (Number.isNaN(discountPrice) || discountPrice < 0) return '예약 판매 할인가는 0 이상의 숫자여야 합니다.';
		if (startDate && endDate && new Date(startDate) > new Date(endDate)) {
			return '예약 종료일은 시작일보다 이후여야 합니다.';
		}
		return null;
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		const validationError = getValidationError();
		if (validationError) {
			toast.error(validationError);
			return;
		}

		try {
			const payload = {
				productAutoId: Number(formData.productAutoId),
				scheduledShipmentDate: (formData.scheduledShipmentDate ?? '').trim(),
				discountPrice: Number(formData.discountPrice) || 0,
				startDate: formData.startDate,
				endDate: formData.endDate,
				bannerImageUrl: formData.bannerImageUrl,
			};

			const response = isEditMode
				? await authClient.patch(`/pre-sale-products/${saleProductId}`, payload)
				: await authClient.post('/pre-sale-products', payload);
			const preSaleProductId = response.data.data.preSaleProductId;
			toast.success(`${preSaleProductId}번 예약 상품이 등록되었습니다.`);

			navigate('/product/pre-sale-product/list');
		} catch (err) {
			if (err instanceof AxiosError) {
				const data = err.response?.data as { message?: string | string[] } | undefined;
				const message = data?.message != null ? (Array.isArray(data.message) ? data.message.join('. ') : String(data.message)) : err.message;
				toast.error(message || '요청 처리 중 오류가 발생했습니다.');
				console.error(err.stack);
			} else {
				toast.error('요청 처리 중 오류가 발생했습니다.');
			}
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '예약 판매 상품 수정' : '예약 판매 상품 등록'}</PageTitle>

				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-8"
				>
					<div className="bg-white p-6 rounded-lg shadow-sm border border-gray-200">
						<label className="block text-sm font-semibold text-gray-900 mb-3">
							대상 상품 선택 <span className="text-red-500">*</span>
						</label>

						{selectedProduct && (
							<div className="mb-4 flex items-center justify-between p-4 bg-rose-50 border border-rose-200 rounded-lg">
								<div className="flex items-center gap-3">
									<div className="w-12 h-12 bg-white rounded overflow-hidden flex items-center justify-center border border-rose-100">
										{(selectedProduct?.mainImage ?? selectedProduct.images?.[0]?.url) ? (
											<img
												src={getImageUrl(selectedProduct?.mainImage ?? selectedProduct.images[0].url)}
												alt={selectedProduct.name}
												className="w-full h-full object-cover"
											/>
										) : (
											<span className="text-xs text-gray-400">IMG</span>
										)}
									</div>
									<div>
										<div className="font-bold text-gray-800">{selectedProduct.name}</div>
										<div className="text-xs text-gray-500">Product Auto ID: {selectedProduct.id}</div>
										<div className="text-xs text-gray-500">Product ID: {selectedProduct.productId}</div>
									</div>
								</div>
								<button
									type="button"
									onClick={() => {
										setSelectedProduct(null);
										setFormData((prev) => ({ ...prev, productAutoId: '' }));
									}}
									className={`text-xs text-gray-500 underline hover:text-red-500 ${isEditMode ? 'hidden' : ''}`}
								>
									변경하기
								</button>
							</div>
						)}

						{!selectedProduct && (
							<>
								<div className="flex gap-2">
									<input
										value={query}
										onChange={(e) => setQuery(e.target.value)}
										onKeyDown={(e) => {
											if (e.key === 'Enter') {
												e.preventDefault();
												void handleSearch(1);
											}
										}}
										className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
										placeholder="상품명 또는 상품ID로 검색"
									/>
									<button
										type="button"
										onClick={() => handleSearch(1)}
										className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:bg-gray-400"
										disabled={isSearching}
									>
										{isSearching ? '검색 중...' : '검색'}
									</button>
								</div>

								{results?.length > 0 && (
									<div className="mt-4 border rounded-lg max-h-72 overflow-auto divide-y divide-gray-100 bg-white shadow-inner">
										{results.map((p) => {
											const name = p?.name || '';
											const productAutoId = p?.id;
											const productId = p?.productId;
											const img = p?.mainImage ?? p?.images?.[0]?.url;
											return (
												<button
													key={`${productAutoId}-${productId}`}
													type="button"
													onClick={() => handleSelectProduct(p)}
													className={`w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 transition-colors ${
														selectedProduct?.id === productAutoId ? 'bg-rose-50' : ''
													}`}
												>
													<div className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex items-center justify-center shrink-0">
														{img ? (
															<img
																src={getImageUrl(img)}
																alt={name}
																className="w-full h-full object-cover"
															/>
														) : (
															<span className="text-xs text-gray-400">IMG</span>
														)}
													</div>
													<div className="flex-1">
														<div className="font-medium text-gray-800">{name}</div>
														<div className="text-xs text-gray-500">ProductAutoId: {productAutoId}</div>
														<div className="text-xs text-gray-500">ProductId: {productId}</div>
													</div>
												</button>
											);
										})}
										{hasMore && (
											<div className="p-2 bg-gray-50 sticky bottom-0">
												<button
													type="button"
													onClick={() => handleSearch(page + 1)}
													className="w-full py-2 border bg-white rounded-lg hover:bg-gray-50 text-sm text-gray-600 shadow-sm"
													disabled={isSearching}
												>
													더 보기
												</button>
											</div>
										)}
									</div>
								)}
							</>
						)}
					</div>

					{selectedProduct && (
						<div className="flex items-start gap-4 p-4 mt-4 bg-white border border-gray-200 rounded-lg shadow-sm">
							<div className="flex-shrink-0 w-24 h-24 overflow-hidden bg-gray-100 border rounded-md">
								{selectedProduct.mainImage ? (
									<img
										src={getImageUrl(selectedProduct.mainImage)}
										alt={selectedProduct.name}
										className="object-cover w-full h-full"
									/>
								) : (
									<div className="flex items-center justify-center w-full h-full text-xs text-gray-400">No Image</div>
								)}
							</div>

							<div className="flex-1 min-w-0">
								<div className="flex justify-between items-start">
									<div>
										<p className="text-xs text-gray-500 mb-1">
											Product Auto ID: {selectedProduct.id} <span className="mx-1">|</span> Product ID:{' '}
											{selectedProduct.productId}
										</p>
										<h3 className="text-lg font-bold text-gray-900 leading-tight truncate">{selectedProduct.name}</h3>
									</div>

									<div className="flex flex-col items-end gap-1">
										<span
											className={`px-2 py-0.5 text-xs font-semibold rounded ${
												selectedProduct.status === 'ON_SALE'
													? 'bg-green-100 text-green-700 border border-green-200'
													: 'bg-gray-100 text-gray-600 border border-gray-200'
											}`}
										>
											{selectedProduct.status}
										</span>
										{selectedProduct.isSoldOut && <span className="text-xs font-bold text-red-500">품절</span>}
									</div>
								</div>

								<div className="mt-2">
									{Number(selectedProduct.discountAmount) > 0 ? (
										<div className="flex items-baseline gap-2">
											<span className="text-lg font-bold text-red-600">
												{(Number(selectedProduct.price) - Number(selectedProduct.discountAmount)).toLocaleString()}원
											</span>
											<span className="text-sm text-gray-400 line-through">
												{Number(selectedProduct.price).toLocaleString()}원
											</span>
										</div>
									) : (
										<span className="text-lg font-bold text-gray-900">{Number(selectedProduct.price).toLocaleString()}원</span>
									)}
								</div>

								<div className="mt-2 flex items-center gap-3 text-sm text-gray-600">
									<span>
										재고: <b>{Number(selectedProduct.quantity).toLocaleString()}</b>개
									</span>
									{selectedProduct.isLatest && (
										<>
											<span className="w-px h-3 bg-gray-300"></span>
											<span className="text-blue-600 text-xs font-medium">최신 버전</span>
										</>
									)}
								</div>
							</div>
						</div>
					)}

					<div>
						<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
							<label className="block text-gray-700 font-semibold">배너 이미지</label>
							<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 1200*628</span>
						</div>
						{formData.bannerImageUrl && (
							<div className="relative w-fit mt-2">
								<img
									src={getImageUrl(formData.bannerImageUrl)}
									alt="배너 이미지"
									className="w-32 h-32 object-cover rounded"
								/>
								<button
									onClick={handleBannerImageDelete}
									className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
								>
									<MinusCircleIcon className="w-4 h-4" />
								</button>
							</div>
						)}
						<input
							key={bannerImageInputKey}
							type="file"
							accept="image/*"
							onChange={handleBannerImageUpload}
							className="w-full border-gray-300 rounded-lg shadow-sm mt-2"
						/>
					</div>

					<div className="grid grid-cols-1 gap-6 md:grid-cols-2">
						<div className="flex flex-col gap-2">
							<label
								htmlFor="startDate"
								className="text-sm font-semibold text-gray-700"
							>
								판매 시작일 <span className="text-red-500">*</span>
							</label>
							<input
								type="datetime-local"
								id="startDate"
								name="startDate"
								step="1"
								value={formData.startDate}
								onChange={handleChange}
								required
								className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>

						<div className="flex flex-col gap-2">
							<label
								htmlFor="endDate"
								className="text-sm font-semibold text-gray-700"
							>
								판매 종료일 <span className="text-red-500">*</span>
							</label>
							<input
								type="datetime-local"
								id="endDate"
								name="endDate"
								step="1"
								value={formData.endDate}
								onChange={handleChange}
								required
								className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>
					</div>

					<div className="flex flex-col gap-2">
						<label
							htmlFor="scheduledShipmentDate"
							className="text-sm font-semibold text-gray-700"
						>
							배송 예정일 (문구) <span className="text-red-500">*</span>
						</label>
						<textarea
							ref={scheduledShipmentDateRef}
							id="scheduledShipmentDate"
							name="scheduledShipmentDate"
							value={formData.scheduledShipmentDate}
							onChange={handleChange}
							required
							rows={1}
							className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none resize-none overflow-hidden"
							placeholder="예) 12월 25일부터 순차 배송"
						/>
					</div>

					<div className="flex flex-col gap-2">
						<label
							htmlFor="discountPrice"
							className="text-sm font-semibold text-gray-700"
						>
							예약 판매 할인가(円) <span className="text-red-500">*</span>
						</label>
						<input
							type="number"
							id="discountPrice"
							name="discountPrice"
							value={formData.discountPrice}
							onChange={handleChange}
							className="w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							placeholder="예) 2000"
						/>
					</div>

					<div className="flex justify-end gap-3 pt-4 border-t border-gray-100">
						<button
							type="button"
							onClick={() => navigate(-1)}
							className="rounded bg-gray-200 px-4 py-2 text-sm font-medium text-gray-700 hover:bg-gray-300"
						>
							취소
						</button>
						<button
							type="submit"
							className="rounded bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 shadow-md"
						>
							{isEditMode ? '수정하기' : '등록하기'}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default PreSaleProductEditorPage;
