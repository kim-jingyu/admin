import { getInfluencerPreSaleProduct } from 'apis/influencer';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { Collaboration } from 'enum/collaboration';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useAutoResizeTextarea } from 'hooks/useAutoResizeTextarea';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { stripTime, toDateInputValue } from 'utils/date';
import { validateImageFiles, validateInfluencerPreSaleProduct } from './validate';
import { PreSaleProduct } from './interface';
import QuillEditorWithImageUploader from 'components/Form/Editor/Quill/WithImageUploader';
import { SERVER_DOMAIN } from 'common/config';
import { URI } from 'common/path';
import WearImagesSection from './WearImagesSection';
import { buildInfluencerPreSaleProductBody } from './helper/buildBody';
import { saveInfluencerPreSaleProduct } from './helper/save';
import { mapResponseToForm } from './mapper/mapResponseToForm';
import { syncInfluencer, syncProduct } from './helper/syncReferenceData';
import { useInfluencerSelectModel } from './hooks/useInfluencerSelectModel';
import { useProductSelectModel } from './hooks/useProductSelectModel';
import { uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';

const defaultPreSaleProduct = {
	influencerId: '',
	preSaleProductId: null,
	startDate: null,
	endDate: null,
	description: '',
	discountPrice: null,
	collaboration: Collaboration.NORMAL,
	isActive: true,
	commissionRate: null,
	contents: null,
	images: [],
};

type ProductItem = {
	preSaleProductId: number;
	product: { name: string };
	startDate?: Date | null;
	endDate?: Date | null;
	discountPrice?: number | null;
};

export const InfluencerPreSaleProductEditor = () => {
	const { id } = useParams();
	const isEditMode = Boolean(id);
	const MAX_IMAGES = 5;

	const [influences, setInfluences] = useState<Array<{ influencerId: string; name: string }>>([]);
	const [products, setProducts] = useState<ProductItem[]>([]);
	const [influencerSearchTerm, setInfluencerSearchTerm] = useState('');
	const [productSearchTerm, setProductSearchTerm] = useState('');
	const [quillEditor, setQuillEditor] = useState(null);
	const [form, setForm] = useState<PreSaleProduct>(defaultPreSaleProduct);
	const [selectedProductSnapshot, setSelectedProductSnapshot] = useState<ProductItem | null>(null);
	const [selectedInfluencerSnapshot, setSelectedInfluencerSnapshot] = useState<{ influencerId: string; name: string } | null>(null);
	const descriptionTextareaRef = useAutoResizeTextarea(form.description);

	const navigate = useNavigate();
	const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};
	const influencerSelect = useInfluencerSelectModel({
		isEditMode,
		influencerSearchTerm,
		setInfluencerSearchTerm,
		influences,
		selectedInfluencerId: form.influencerId,
		selectedItem: selectedInfluencerSnapshot,
	});

	const productSelect = useProductSelectModel({
		isEditMode,
		productSearchTerm,
		setProductSearchTerm,
		products,
		selectedProductId: form.preSaleProductId,
		selectedItem: selectedProductSnapshot,
	});

	const selectedProduct = useMemo(() => {
		if (isEditMode) return products[0] ?? null;
		return selectedProductSnapshot; // ✅ 여기로 끝
	}, [isEditMode, products, selectedProductSnapshot]);

	const previewStartDate = selectedProduct?.startDate ?? form.startDate ?? null;
	const previewEndDate = selectedProduct?.endDate ?? form.endDate ?? null;
	const previewDiscountPrice = selectedProduct?.discountPrice ?? form.discountPrice ?? null;

	const handleSubmit = async () => {
		if (!validateInfluencerPreSaleProduct(form)) return;

		const body = buildInfluencerPreSaleProductBody({
			form,
			isEditMode,
			preview: { previewStartDate, previewEndDate, previewDiscountPrice },
		});
		try {
			const influencerPreSaleProductId = await saveInfluencerPreSaleProduct({ isEditMode, id, body });
			navigate(URI.INFLUENCER_PRE_SALE_PRODUCT_LIST);
			toast.success(isEditMode ? '프리세일 상품이 수정되었습니다.' : '프리세일 상품이 생성되었습니다.');
		} catch (error: any) {
			const message = error?.response?.data?.message ?? '프리세일 상품 생성 중 오류가 발생했습니다.';
			toast.error(message);
		}
	};

	const handleDragEnd = useCallback(
		(result: any) => {
			if (!result.destination) return;
			const reordered = Array.from(form.images);
			const [removed] = reordered.splice(result.source.index, 1);
			reordered.splice(result.destination.index, 0, removed);
			setField('images', reordered);
		},
		[form.images],
	);

	const handleImageDelete = useCallback(
		(index: number) => {
			setField(
				'images',
				form.images.filter((_, i) => i !== index),
			);
		},
		[form.images],
	);

	const handleFilesSelected = useCallback(
		async (files: FileList) => {
			try {
				const validated = validateImageFiles({
					files,
					currentCount: form.images.length,
					maxImages: MAX_IMAGES,
				});
				if (!validated) return;
				const urls = await uploadOptimizedImages(validated, NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'influencer-pre-sale-product');
				const validUrls = urls.filter((url): url is string => typeof url === 'string' && url.length > 0);
				setField('images', [...form.images, ...validUrls]);
			} catch (error: any) {
				toast.error('画像のアップロードに失敗しました。 ' + (error?.response?.data?.message ?? '運営者にお問い合わせくださいませ'));
			}
		},
		[form.images.length],
	);

	// ✅ 프리세일 상품 상세 조회
	useEffect(() => {
		if (!isEditMode || !id) return;
		const run = async () => {
			try {
				const res = await getInfluencerPreSaleProduct(Number(id));
				setForm(mapResponseToForm(res));
				syncInfluencer(res, setInfluences);
				syncProduct(res, setProducts);
			} catch (e) {
				console.error(e);
			}
		};
		run();
	}, [isEditMode, id]);

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '인플루언서 프리세일 상품 수정' : '인플루언서 프리세일 상품 등록'}</PageTitle>

				<div className="mt-6 space-y-6">
					{/* 인플루언서 */}
					{/* 인플루언서 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">인플루언서</label>
						<Select
							{...influencerSelect.serverProps}
							options={influencerSelect.options}
							value={influencerSelect.value}
							onChange={(opt: any) => {
								if (isEditMode) return;

								const selectedId = opt?.value ?? '';
								setField('influencerId', selectedId);

								// ✅ 추가: 검색 결과(rawItems)에서 현재 선택된 객체를 찾아 스냅샷에 저장
								// 이렇게 해야 검색어가 초기화되어도 '이름'을 기억할 수 있습니다.
								const found = influencerSelect.rawItems?.find((i) => i.influencerId === selectedId) ?? null;
								setSelectedInfluencerSnapshot(found);

								setInfluencerSearchTerm('');
							}}
							isDisabled={isEditMode}
							placeholder={isEditMode ? '조회된 인플루언서' : '이름을 입력해서 검색 후 선택'}
							isLoading={!isEditMode && influencerSelect.loading}
						/>
					</div>
					{/* 예약 상품 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">프리세일 상품</label>
						<Select
							{...productSelect.serverProps}
							options={productSelect.options}
							value={productSelect.value}
							onChange={(opt: any) => {
								if (isEditMode) return;
								const id = opt?.value != null ? Number(opt.value) : null;
								setField('preSaleProductId', id);
								const found = (productSelect as any).rawItems?.find((p: any) => Number(p.preSaleProductId) === id) ?? null;
								setSelectedProductSnapshot(found);
								setProductSearchTerm('');
							}}
							isDisabled={isEditMode}
							placeholder={isEditMode ? '조회된 상품' : '상품명/ID 검색 후 선택'}
							isLoading={!isEditMode && productSelect.loading}
						/>

						<p>예약상품 시작일: {previewStartDate ? stripTime(previewStartDate) : '-'}</p>
						<p>예약상품 종료일: {previewEndDate ? stripTime(previewEndDate) : '-'}</p>
						<p>할인 가격: {previewDiscountPrice == null ? '-' : Math.trunc(previewDiscountPrice)} (¥)</p>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						{/* 콜라보 여부 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">콜라보 여부</label>
							<Select
								options={[
									{ value: Collaboration.NORMAL, label: '노멀' },
									{ value: Collaboration.COLLABORATED, label: '콜라보레이션' },
								]}
								value={[
									{ value: Collaboration.NORMAL, label: '노멀' },
									{ value: Collaboration.COLLABORATED, label: '콜라보레이션' },
								].find((o) => o.value === form.collaboration)}
								onChange={(opt: any) => setField('collaboration', opt?.value ?? Collaboration.NORMAL)}
								placeholder="선택해주세요"
							/>
						</div>

						{/* 활성 여부 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">활성 여부</label>
							<Select
								options={[
									{ value: true, label: '활성화' },
									{ value: false, label: '비활성화' },
								]}
								value={
									[
										{ value: true, label: '활성화' },
										{ value: false, label: '비활성화' },
									].find((o) => o.value === form.isActive) ?? null
								}
								onChange={(opt: any) => setField('isActive', Boolean(opt?.value))}
								placeholder="선택해주세요"
							/>
						</div>

						{/* 수수료 */}
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">수수료</label>
							<input
								type="number"
								value={form.commissionRate ?? ''}
								onChange={(e) => setField('commissionRate', e.target.value === '' ? null : Number(e.target.value))}
								min={0}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
							/>
						</div>

						{/* 할인가격 */}
						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">할인가격</label>
								<input
									type="number"
									value={form.discountPrice ?? ''}
									onKeyDown={(e) => {
										if (['.', ',', 'e', 'E', '+', '-'].includes(e.key)) {
											e.preventDefault();
										}
									}}
									onChange={(e) => {
										const value = e.target.value;

										if (value === '') {
											setField('discountPrice', null);
											return;
										}
										setField('discountPrice', Math.trunc(Number(value)));
									}}
									min={0}
									step={1}
									inputMode="numeric"
									pattern="[0-9]*"
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						)}

						{/* 시작일 */}
						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">시작일</label>
								<input
									type="date"
									value={toDateInputValue(form.startDate)}
									onChange={(e) => setField('startDate', e.target.value ? new Date(`${e.target.value}T00:00:00`) : null)}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						)}

						{/* 종료일 */}
						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2">
								<label className="block text-sm font-medium text-gray-700">종료일</label>
								<input
									type="date"
									value={toDateInputValue(form.endDate)}
									onChange={(e) => setField('endDate', e.target.value ? new Date(`${e.target.value}T00:00:00`) : null)}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								/>
							</div>
						)}

						{form.collaboration === Collaboration.COLLABORATED && (
							<WearImagesSection
								images={form.images}
								maxImages={MAX_IMAGES}
								onDragEnd={handleDragEnd}
								onDelete={handleImageDelete}
								onFilesSelected={handleFilesSelected}
							/>
						)}

						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2 md:col-span-2">
								<label className="block text-sm font-medium text-gray-700">컨텐츠</label>
								<div className="w-full">
									<QuillEditorWithImageUploader
										placeholder="컨텐츠를 적어주세요"
										initialContents={form.contents}
										onChange={(contents) => setField('contents', contents ?? null)}
										onQuillReady={setQuillEditor}
										domain={SERVER_DOMAIN}
									/>
								</div>
							</div>
						)}

						{/* 설명 - 내용 길이에 맞게 높이 자동 조절 */}
						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2 md:col-span-2">
								<label className="block text-sm font-medium text-gray-700">설명</label>
								<textarea
									ref={descriptionTextareaRef}
									value={form.description ?? ''}
									onChange={(e) => setField('description', e.target.value)}
									rows={1}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 resize-none overflow-hidden"
								/>
							</div>
						)}
					</div>

					<div className="flex justify-end gap-3 pt-2">
						<button
							type="button"
							onClick={handleSubmit}
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{isEditMode ? '수정' : '등록'}
						</button>
					</div>
				</div>
			</div>
		</Card>
	);
};
