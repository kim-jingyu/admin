import React, { useEffect, useState } from 'react';
import { useAutoResizeTextarea } from 'hooks/useAutoResizeTextarea';
import { useNavigate, useParams } from 'react-router-dom';
import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { toast } from 'react-toastify';
import { URI } from 'common/path';
import QuillEditorWithImageUploader from 'components/Form/Editor/Quill/WithImageUploader';
import { SERVER_DOMAIN } from 'common/config';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { MinusCircleIcon } from '@heroicons/react/24/outline';
import ImageDropper from 'components/Form/Input/Image/ImageDropper';
import Select from 'react-select';
import { fileSizeCheck, uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';
import { getImageUrl } from '../../utils/image.util';

const customStyles = {
	menuList: (provided) => ({
		...provided,
		maxHeight: '200px',
		overflowY: 'auto',
	}),
};

enum Collaboration {
	NORMAL = 'NORMAL',
	COLLABORATED = 'COLLABORATED',
}

const InfluencerProductEditor = () => {
	const { influencerProductId } = useParams();
	const isEditMode = Boolean(influencerProductId);
	const navigate = useNavigate();
	const [quillEditor, setQuillEditor] = useState(null);
	const MAX_IMAGES = 5;
	const [product, setProduct] = useState({
		influencerId: '',
		productId: 0,
		startDate: '',
		endDate: '',
		commissionRate: '',
		description: '',
		contents: null,
		price: 0,
		discountAmount: 0,
		discountPrice: 0,
		collaboration: Collaboration.NORMAL,
	});

	const [influencers, setInfluencers] = useState([]);
	const [influencerSearchTerm, setInfluencerSearchTerm] = useState('');
	const [sellerSearchTerm, setSellerSearchTerm] = useState('');
	const [search, setSearch] = useState(true);
	const [sellers, setSellers] = useState([]);
	const [searchSellers, setSearchSellers] = useState([]);
	const [selectedSellerId, setSelectedSellerId] = useState('');
	const [products, setProducts] = useState([]);
	const [productSearchTerm, setProductSearchTerm] = useState('');
	const [imgUrls, setImgUrls] = useState<Array<{ url: string; file?: File }>>([]);
	const descriptionTextareaRef = useAutoResizeTextarea(product.description);

	const handleFilesSelected = async (files: FileList) => {
		try {
			const fileArray = Array.from(files);

			const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
			const invalidTypeFiles = fileArray.filter((file) => !allowedTypes.includes(file.type));
			if (invalidTypeFiles.length > 0) {
				toast.error('PNG, JPG, JPEG, GIF 파일만 업로드 가능합니다.');
				return;
			}

			const oversizeFiles = fileArray.filter((file) => !fileSizeCheck(file));
			if (oversizeFiles.length > 0) {
				toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
				return;
			}

			if (imgUrls.length + fileArray.length > MAX_IMAGES) {
				toast.error(`이미지는 최대 ${MAX_IMAGES}개까지 등록할 수 있습니다.`);
				return;
			}

			const urls = await uploadOptimizedImages(fileArray, NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'product');
			const newImages = urls.filter((url): url is string => typeof url === 'string').map((url) => ({ url }));

			setImgUrls((prev) => [...prev, ...newImages]);
		} catch (error) {
			console.error('Error uploading images:', error);
			toast.error('이미지 업로드에 실패했습니다.');
		}
	};

	const handleImageDelete = (index: number) => {
		setImgUrls((prev) => {
			const target = prev[index];
			// 업로드한 blob URL 인 경우에만 메모리 해제
			if (target?.url && target.url.startsWith('blob:')) {
				try {
					URL.revokeObjectURL(target.url);
				} catch (e) {
					console.error('Failed to revoke object URL', e);
				}
			}
			return prev.filter((_, i) => i !== index);
		});
	};

	const handleDragEnd = (result: any) => {
		if (!result.destination) return;
		const reorderedImages = Array.from(imgUrls);
		const [removed] = reorderedImages.splice(result.source.index, 1);
		reorderedImages.splice(result.destination.index, 0, removed);
		setImgUrls(reorderedImages);
	};

	const productOptions = products.map((prod) => ({
		value: prod.productId,
		label: `${prod.name} (ID: ${prod.productId})`,
	}));

	useEffect(() => {
		const params: Record<string, any> = {
			page: 1,
			limit: 1000,
		};
		// 판매자 목록 가져오기
		authClient
			.get('/sellers/search', { params })
			.then((res) => {
				setSellers(res.data.data.items);
			})
			.catch((err) => {
				console.error(err);
				toast.error('판매자 목록을 불러오는데 실패했습니다.');
			});

		// 수정 모드일 경우 기존 데이터 가져오기
		if (isEditMode) {
			authClient
				.get(`/influencer-products/${influencerProductId}`)
				.then((res) => {
					const data = res.data.data;
					setProduct({
						influencerId: data.influencer.influencerId,
						productId: data.product.productId,
						startDate: new Date(data.startDate).toISOString().split('T')[0],
						endDate: new Date(data.endDate).toISOString().split('T')[0],
						commissionRate: data.commissionRate,
						description: data.description,
						contents: data.contents,
						price: data.product.price,
						discountAmount: data.product.discountAmount,
						discountPrice: data.discountPrice,
						collaboration: data.collaboration,
					});
					let images: Array<{ url: string }> = [];
					if (Array.isArray(data.images)) {
						images = data.images.map((img) => {
							if (typeof img === 'string') {
								return { url: img };
							} else if (img && typeof img.url === 'string') {
								return { url: img.url };
							}
							return { url: '' };
						});
					}
					setImgUrls(images);
					authClient
						.get(`/products/productId/${data.product.productId}`)
						.then((productRes) => {
							if (!productRes.data.data.seller) {
								toast.error('판매자 정보를 불러오는데 실패했습니다. 운영자에게 문의해주세요.');
							}
							setSelectedSellerId(productRes.data.data.seller.sellerId);
							fetchProductsBySeller(productRes.data.data.seller.sellerId);
						})
						.catch((err) => {
							console.error(err);
							toast.error('상품 정보를 불러오는데 실패했습니다.');
						});
				})
				.catch((err) => {
					console.error(err);
					toast.error('인플루언서 상품 정보를 불러오는데 실패했습니다.');
				});
		}
	}, [influencerProductId, isEditMode]);

	// 인플루언서 검색
	useEffect(() => {
		const searchInfluencers = async () => {
			try {
				const endpoint = influencerSearchTerm ? `/influencers/search?query=${influencerSearchTerm}` : '/influencers?page=1&limit=1000';
				const response = await authClient.get(endpoint);
				setInfluencers(response.data.data.items);
			} catch (err) {
				console.error(err);
				// toast.error("인플루언서 검색에 실패했습니다.");
			}
		};

		const debounceTimer = setTimeout(() => {
			searchInfluencers();
		}, 300); // 300ms 디바운스

		return () => clearTimeout(debounceTimer);
	}, [influencerSearchTerm]);

	// 셀러 검색
	useEffect(() => {
		const searchSellers = async () => {
			if (search) {
				try {
					const endpoint = sellerSearchTerm ? `/sellers/search?searchText=${sellerSearchTerm}` : '/sellers?page=1&limit=1000';
					const response = await authClient.get(endpoint);
					setSearchSellers(response.data.data.items);
				} catch (err) {
					console.error(err);
				}
			}
			setSearch(true);
		};
		const debounceTimer = setTimeout(() => {
			searchSellers();
		}, 300); // 300ms 디바운스
		return () => clearTimeout(debounceTimer);
	}, [sellerSearchTerm]);

	// 상품 검색
	useEffect(() => {
		const searchProducts = async () => {
			if (!selectedSellerId) return;

			try {
				const endpoint = `/products/sellers/${selectedSellerId}?searchText=${productSearchTerm}&isDisplayed=true&page=1&limit=1000`;
				const response = await authClient.get(endpoint);
				setProducts(response.data.data.items);
			} catch (err) {
				console.error(err);
				// toast.error("상품 검색에 실패했습니다.");
			}
		};

		const debounceTimer = setTimeout(() => {
			searchProducts();
		}, 300); // 300ms 디바운스

		return () => clearTimeout(debounceTimer);
	}, [productSearchTerm, selectedSellerId]);

	const fetchProductsBySeller = (sellerId) => {
		authClient
			.get(`/products/sellers/${sellerId}?searchText=&isDisplayed=true&page=1&limit=1000`)
			.then((res) => {
				setProducts(res.data.data.items);
			})
			.catch((err) => {
				console.error(err);
				toast.error('상품 목록을 불러오는데 실패했습니다.');
			});
	};

	const handleSellerChange = (e) => {
		const sellerId = e.target.value;
		setSelectedSellerId(sellerId);
		setProduct({ ...product, productId: 0 }); // 상품 선택 초기화
		setProductSearchTerm(''); // 검색어 초기화
		if (sellerId) {
			fetchProductsBySeller(sellerId);
		} else {
			setProducts([]);
		}
	};

	const handleChange = (e) => {
		const { name, value } = e.target;
		const numericFields = ['productId', 'discountPrice', 'price', 'discountAmount', 'commissionRate']; // influencerId 제외
		let processedValue = value;
		if (numericFields.includes(name) && value !== '') {
			// 앞의 0 제거 (예: 00123 -> 123)
			processedValue = value.replace(/^0+/, '') || '0';
		}

		const parsedValue = numericFields.includes(name) ? Number(processedValue) : processedValue;

		if (name === 'productId') {
			const productId = Number(processedValue);
			const selected = products.find((p) => p.productId === productId);
			setProduct((prev) => ({
				...prev,
				productId,
				price: selected?.price ?? 0,
				discountAmount: selected?.discountAmount ?? 0,
				collaboration: selected?.collaboration,
			}));
		} else {
			setProduct({
				...product,
				[name]: parsedValue,
			});
		}
	};

	const validateProduct = () => {
		if (!product.influencerId) {
			toast.warn('인플루언서를 선택해 주세요.');
			return false;
		}
		if (product.productId === null || product.productId === undefined || product.productId === 0) {
			toast.warn('상품을 선택해 주세요.');
			return false;
		}
		if (!product.startDate) {
			toast.warn('시작일을 입력해 주세요.');
			return false;
		}
		if (!product.endDate) {
			toast.warn('종료일을 입력해 주세요.');
			return false;
		}
		if (new Date(product.startDate) >= new Date(product.endDate)) {
			toast.warn('종료일은 시작일보다 늦어야 합니다.');
			return false;
		}
		if (product.commissionRate === '' || product.commissionRate === null || product.commissionRate === undefined) {
			toast.warn('수수료율을 입력해 주세요.');
			return false;
		}
		if (!product.discountPrice && product.discountPrice !== 0) {
			toast.warn('할인가격을 입력해 주세요.');
			return false;
		}
		if (product.discountPrice < 0) {
			toast.warn('할인가격은 0 이상이어야 합니다.');
			return false;
		}
		// if (!product.description) {
		// 	toast.warn("설명을 입력해 주세요.");
		// 	return false;
		// }
		return true;
	};

	const handleSubmit = (e) => {
		e.preventDefault();
		if (product.collaboration === Collaboration.COLLABORATED && !validateProduct()) return;

		console.log(imgUrls);

		const images = imgUrls.map((url) => url.url);

		const submitData =
			product.collaboration === Collaboration.COLLABORATED
				? {
						...product,
						commissionRate: parseFloat(product.commissionRate),
						discountPrice: Number(product.discountPrice),
						contents: quillEditor?.getContents()?.ops,
						images: images,
						collaboration: product.collaboration,
					}
				: {
						commissionRate: parseFloat(product.commissionRate),
						influencerId: product.influencerId,
						productId: product.productId,
						collaboration: product.collaboration || Collaboration.NORMAL,
					};

		const apiCall = isEditMode
			? authClient.put(`/influencer-products/${influencerProductId}`, submitData)
			: authClient.post('/influencer-products', submitData);

		apiCall
			.then(() => {
				toast.success(isEditMode ? '인플루언서 상품이 수정되었습니다.' : '인플루언서 상품이 등록되었습니다.');
				navigate(URI.INFLUENCER_PRODUCT_LIST);
			})
			.catch((err) => {
				console.error(err);
				toast.error(isEditMode ? '인플루언서 상품 수정에 실패했습니다.' : '인플루언서 상품 등록에 실패했습니다.');
			});
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '인플루언서 상품 수정' : '인플루언서 상품 등록'}</PageTitle>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">인플루언서</label>
						<div className="space-y-2">
							<input
								type="text"
								placeholder="인플루언서 이름으로 검색"
								value={influencerSearchTerm}
								onChange={(e) => setInfluencerSearchTerm(e.target.value)}
								disabled={isEditMode}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 disabled:bg-gray-100 disabled:text-gray-500"
							/>
							<Select
								options={influencers.map((i) => ({ value: i.influencerId, label: i.name }))}
								onChange={(selectedOption) => handleChange({ target: { name: 'influencerId', value: selectedOption.value } })}
								styles={customStyles}
								isDisabled={isEditMode}
								placeholder="선택해주세요"
								value={
									influencers
										.map((i) => ({ value: i.influencerId, label: i.name }))
										.find((option) => option.value === product.influencerId) || null
								}
							/>
						</div>
					</div>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 판매자 선택 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">판매자</label>
							<div className="relative">
								<input
									type="text"
									placeholder="판매자 이름으로 검색"
									value={sellerSearchTerm}
									onChange={(e) => {
										setSellerSearchTerm(e.target.value);
									}}
									disabled={isEditMode}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 disabled:bg-gray-100 disabled:text-gray-500"
								/>
								{sellerSearchTerm && sellers.length > 0 && (
									<ul className="absolute z-10 w-full bg-white border border-gray-300 rounded-md shadow mt-1 max-h-60 overflow-y-auto">
										{searchSellers.map((seller) => (
											<li
												key={seller.sellerId}
												onClick={() => {
													setSearch(false);
													setSelectedSellerId(seller.sellerId);
													setSellerSearchTerm(seller.name);
													//	setSellers([]);
													setSearchSellers([]);
													setProduct({ ...product, productId: 0 });
												}}
												className="px-3 py-2 hover:bg-rose-100 cursor-pointer"
											>
												{seller.name} (ID: {seller.sellerId})
											</li>
										))}
									</ul>
								)}
							</div>
							<Select
								options={sellers.map((seller) => ({
									value: seller.sellerId,
									label: seller.name,
								}))}
								value={
									sellers
										.map((seller) => ({ value: seller.sellerId, label: seller.name }))
										.find((option) => option.value === selectedSellerId) || null
								}
								onChange={(selectedOption) => handleSellerChange({ target: { value: selectedOption ? selectedOption.value : '' } })}
								isDisabled={isEditMode}
								placeholder="선택해주세요"
								styles={customStyles}
							/>
						</div>

						{/* 상품 선택 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">상품</label>
							<div className="space-y-2">
								<input
									type="text"
									placeholder="상품명 또는 ID로 검색"
									value={productSearchTerm}
									onChange={(e) => setProductSearchTerm(e.target.value)}
									disabled={isEditMode || !selectedSellerId}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 disabled:bg-gray-100 disabled:text-gray-500"
								/>
								<Select
									options={productOptions}
									value={productOptions.find((opt) => opt.value === product.productId) || null}
									onChange={(selectedOption) => {
										const value = selectedOption ? selectedOption.value : '';
										handleChange({ target: { name: 'productId', value: String(value) } });
									}}
									isDisabled={isEditMode || !selectedSellerId}
									placeholder="선택해주세요"
									styles={customStyles}
								/>
							</div>
							<p>기존 상품의 가격: {Math.trunc(product.price)} (¥)</p>
							<p>기존 상품의 할인될 가격: {Math.trunc(product.discountAmount)} (¥)</p>
							<p>판매가: {Math.trunc(product.price - product.discountAmount)} (¥)</p>
						</div>

						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">콜라보 여부</label>
							<Select
								options={[
									{ value: Collaboration.NORMAL, label: 'NORMAL' },
									{ value: Collaboration.COLLABORATED, label: 'COLLABORATED' },
								]}
								value={[
									{ value: Collaboration.NORMAL, label: 'NORMAL' },
									{ value: Collaboration.COLLABORATED, label: 'COLLABORATED' },
								].find((opt) => opt.value === product.collaboration)}
								onChange={(selectedOption) =>
									setProduct((prev) => ({
										...prev,
										collaboration: selectedOption?.value ?? Collaboration.NORMAL,
									}))
								}
								styles={customStyles}
							/>
						</div>

						{/* 수수료율 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">수수료율 (%)</label>
							<input
								type="number"
								name="commissionRate"
								value={product.commissionRate ? String(product.commissionRate).replace(/^0+/, '') || '0' : product.commissionRate}
								onChange={handleChange}
								required
								step="0.01"
								min="0"
								max="100"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>

						{product.collaboration === Collaboration.COLLABORATED && (
							<>
								{/* 시작일 */}
								<div className="space-y-2">
									<label className="block text-sm font-medium text-gray-700">시작일</label>
									<input
										type="date"
										name="startDate"
										value={product.startDate}
										onChange={handleChange}
										required
										className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
									/>
								</div>

								{/* 종료일 */}
								<div className="space-y-2">
									<label className="block text-sm font-medium text-gray-700">종료일</label>
									<input
										type="date"
										name="endDate"
										value={product.endDate}
										onChange={handleChange}
										required
										className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
									/>
								</div>

								{/* 인플루언서 할인가격 */}
								<div className="space-y-2">
									<label className="block text-sm font-medium text-gray-700">할인가격 (¥)</label>
									<input
										type="number"
										name="discountPrice"
										value={product.discountPrice ? String(Math.trunc(product.discountPrice)).replace(/^0+/, '') || '0' : 0}
										onChange={handleChange}
										required
										className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
									/>
								</div>
							</>
						)}
					</div>
					{product.collaboration === Collaboration.COLLABORATED && (
						<>
							<div className="space-y-4">
								<label className="block text-sm font-medium text-gray-700">착장 이미지</label>
								<DragDropContext onDragEnd={handleDragEnd}>
									<Droppable
										droppableId="images"
										direction="horizontal"
									>
										{(provided) => (
											<div
												ref={provided.innerRef}
												{...provided.droppableProps}
												className="flex items-center space-x-4 flex-nowrap overflow-x-auto"
											>
												{imgUrls.map((img, index) => (
													<Draggable
														key={img.url}
														draggableId={img.url}
														index={index}
													>
														{(provided) => (
															<div
																ref={provided.innerRef}
																{...provided.draggableProps}
																{...provided.dragHandleProps}
																className="relative w-32 h-32 flex-shrink-0 border rounded-lg shadow-sm hover:shadow-md transition-shadow"
															>
																<button
																	onClick={() => handleImageDelete(index)}
																	className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full flex items-center justify-center hover:bg-red-600 transition-colors"
																>
																	<MinusCircleIcon className="w-4 h-4" />
																</button>
																<img
																	src={getImageUrl(img.url)}
																	alt={`${index + 1}번째 이미지`}
																	className="w-full h-full rounded-lg object-cover"
																/>
															</div>
														)}
													</Draggable>
												))}
												{provided.placeholder}
												<ImageDropper onFilesSelected={handleFilesSelected} />
												{imgUrls.length <= 0 && (
													<div className="text-[11px] text-pink-500 font-bold text-left leading-tight w-max ml-2 ">
														*대표이미지 5장 (착용샷)
														<br />
														정사각형 이미지 1080px X 1080px 권장 (5MB 이하 권장 JPG, JPEG, PNG, GIF 양식 파일 등록)
													</div>
												)}
											</div>
										)}
									</Droppable>
								</DragDropContext>
							</div>
							{/* 설명 */}
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">설명</label>
								<textarea
									ref={descriptionTextareaRef}
									name="description"
									value={product.description ?? ''}
									onChange={handleChange}
									rows={1}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 resize-none overflow-hidden"
								/>
							</div>
							{/* Contents */}
							<div className="space-y-2">
								<div className="flex items-center gap-2 flex-wrap">
									<label className="block text-sm font-medium text-gray-700">Contents</label>
									<span className="text-xs text-pink-500 font-bold">
										*인플루언서 스냅샷 이미지 사이즈 1080 × 1350 (3:4, 4:5 비율 유지)
									</span>
								</div>
								<QuillEditorWithImageUploader
									placeholder="Enter product details..."
									initialContents={product.contents}
									onChange={(contents) => setProduct({ ...product, contents })}
									onQuillReady={setQuillEditor}
									domain={SERVER_DOMAIN}
								/>
							</div>
						</>
					)}

					{/* 버튼 */}
					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(URI.INFLUENCER_PRODUCT_LIST)}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEditMode ? '수정' : '등록'}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default InfluencerProductEditor;
