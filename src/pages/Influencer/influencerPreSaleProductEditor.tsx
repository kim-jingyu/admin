import { createInfluencerPreSaleProduct, getInfluencerPreSaleProduct, getInfluences, updateInfluencerPreSaleProduct } from 'apis/influencer';
import { CreateInfluencerPreSaleProduct } from 'apis/interface/influencer';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import { Collaboration } from 'enum/collaboration';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import Select from 'react-select';
import { stripTime, toDateInputValue } from 'utils/date';
import { getPreSaleProductList } from 'apis/pre-sale-product';
import { validateInfluencerPreSaleProduct } from './validate';
import { PreSaleProduct } from './interface';
import QuillEditorWithImageUploader from 'components/Form/Editor/Quill/WithImageUploader';
import { SERVER_DOMAIN } from 'common/config';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import { URI } from 'common/path';
import { MinusCircleIcon, PlusCircleIcon } from '@heroicons/react/24/outline';
import ImageDropper from 'components/Form/Input/Image/ImageDropper';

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
};

interface Option {
	value: number | string | null;
	label: string;
}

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
	const [influences, setInfluences] = useState<Array<{ influencerId: string; name: string }>>([]);
	const [influencerSearchTerm, setInfluencerSearchTerm] = useState('');
	const [quillEditor, setQuillEditor] = useState(null);
	const [products, setProducts] = useState<ProductItem[]>([]);
	const [productSearchTerm, setProductSearchTerm] = useState('');
	const navigate = useNavigate();
	const [form, setForm] = useState<PreSaleProduct>(defaultPreSaleProduct);
	const selectedProduct = useMemo(() => {
		if (form.preSaleProductId == null) return null;
		const idNum = Number(form.preSaleProductId);
		return products.find((p) => Number(p.preSaleProductId) === idNum) ?? null;
	}, [form.preSaleProductId, products]);

	const previewStartDate = selectedProduct?.startDate ?? form.startDate ?? null;
	const previewEndDate = selectedProduct?.endDate ?? form.endDate ?? null;
	const previewDiscountPrice = selectedProduct?.discountPrice ?? form.discountPrice ?? null;

	const influencerOptions: Option[] = useMemo(() => influences.map((i) => ({ value: i.influencerId, label: i.name })), [influences]);

	const productOptions: Option[] = useMemo(
		() => products.map((p) => ({ value: p.preSaleProductId, label: `${p.product.name} (ID: ${p.preSaleProductId})` })),
		[products],
	);

	const setField = <K extends keyof typeof form>(key: K, value: (typeof form)[K]) => {
		setForm((prev) => ({ ...prev, [key]: value }));
	};

	const handleSubmit = async () => {
		let influencerPreSaleProductId = id;
		if (!validateInfluencerPreSaleProduct(form)) return;
		const body: CreateInfluencerPreSaleProduct = {
			influencerId: form.influencerId,
			preSaleProductId: Number(form.preSaleProductId),
			description: form.description,
			collaboration: form.collaboration,
			isActive: Boolean(form.isActive),
			commissionRate: Number(form.commissionRate),
		};
		if (form.collaboration === Collaboration.COLLABORATED) {
			body.startDate = form.startDate;
			body.endDate = form.endDate;
			body.contents = form.contents;
			body.discountPrice = form.discountPrice;
			console.log('a', body.contents);
		}
		if (isEditMode) {
			if (form.collaboration === Collaboration.NORMAL) {
				// ✅ NORMAL → preview 값 사용
				body.startDate = previewStartDate;
				body.endDate = previewEndDate;
				body.discountPrice = previewDiscountPrice == null ? null : Number(previewDiscountPrice);
			} else {
				// ✅ COLLABORATED → form 값 사용
				body.startDate = form.startDate;
				body.endDate = form.endDate;
				body.discountPrice = form.discountPrice == null ? null : Number(form.discountPrice);
			}
		}
		try {
			if (isEditMode && id) {
				await updateInfluencerPreSaleProduct(Number(id), body);
			} else {
				const influencerPreSaleProduct = await createInfluencerPreSaleProduct(body);
				console.log('a', influencerPreSaleProduct);
				influencerPreSaleProductId = String(influencerPreSaleProduct.data.data.influencerPreSaleProductId);
			}

			navigate(`${URI.INFLUENCER_PRE_SALE_PRODUCT_EDITOR}/${influencerPreSaleProductId}`);
			toast.success(isEditMode ? '프리세일 상품이 수정되었습니다.' : '프리세일 상품이 생성되었습니다.');
		} catch (error: any) {
			console.error('[CreateInfluencerPreSaleProduct] error', error);
			const message = error?.response?.data?.message ?? '프리세일 상품 생성 중 오류가 발생했습니다.';
			toast.error(message);
		}
	};

	// ✅ 인플루언서 목록/검색
	useEffect(() => {
		if (isEditMode) return;
		const run = async () => {
			try {
				const res = await getInfluences({ params: { limit: 1000, page: 1, query: influencerSearchTerm } as any });
				setInfluences(res.items ?? []);
			} catch (e) {
				console.error(e);
			}
		};
		run();
	}, [influencerSearchTerm, id]);

	// ✅ 상품 목록/검색
	useEffect(() => {
		if (isEditMode) return;
		const run = async () => {
			try {
				const res = await getPreSaleProductList({ query: productSearchTerm, limit: 1000, page: 1 });
				setProducts(res.items ?? []);
			} catch (e) {
				console.error(e);
			}
		};
		run();
	}, [productSearchTerm, id]);

	// ✅ 프리세일 상품 상세 조회
	useEffect(() => {
		if (!isEditMode || !id) return;
		const run = async () => {
			try {
				const res = await getInfluencerPreSaleProduct(Number(id));
				const influencerId = res.influencerId ?? res.influencer?.influencerId ?? '';
				const preSaleProductId =
					res.preSaleProductId != null
						? Number(res.preSaleProductId)
						: res.preSaleProduct?.preSaleProductId != null
							? Number(res.preSaleProduct.preSaleProductId)
							: null;
				setForm({
					...res,
					influencerId,
					preSaleProductId,
					startDate: res.startDate ? new Date(res.startDate) : null,
					endDate: res.endDate ? new Date(res.endDate) : null,
				});
				const influencerObj = res.influencer ?? (influencerId ? { influencerId, name: res.influencerName ?? influencerId } : null);
				if (influencerObj?.influencerId) {
					setInfluences((prev) => {
						const exists = prev.some((p) => p.influencerId === influencerObj.influencerId);
						return exists
							? prev
							: [{ influencerId: influencerObj.influencerId, name: influencerObj.name ?? influencerObj.influencerId }, ...prev];
					});
				}
				const productObj =
					res.preSaleProduct ??
					(preSaleProductId != null
						? {
								preSaleProductId,
								product: { name: res.preSaleProductName ?? `ID: ${preSaleProductId}` },
								startDate: res.preSaleProductStartDate ? new Date(res.preSaleProductStartDate) : undefined,
								endDate: res.preSaleProductEndDate ? new Date(res.preSaleProductEndDate) : undefined,
								discountPrice: res.preSaleProductDiscountPrice ?? undefined,
							}
						: null);
				if (productObj?.preSaleProductId != null) {
					setProducts((prev) => {
						const exists = prev.some((p) => p.preSaleProductId === productObj.preSaleProductId);
						return exists ? prev : [productObj, ...prev];
					});
				}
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
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">인플루언서</label>
						<input
							type="text"
							placeholder="인플루언서 이름으로 검색"
							value={influencerSearchTerm}
							onChange={(e) => setInfluencerSearchTerm(e.target.value)}
							disabled={isEditMode}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 disabled:bg-gray-100 disabled:text-gray-500"
						/>
						<Select
							options={influencerOptions}
							value={influencerOptions.find((o) => o.value === form.influencerId) ?? null}
							onChange={(opt: any) => setField('influencerId', opt?.value ?? '')}
							isDisabled={isEditMode}
							placeholder="선택해주세요"
						/>
					</div>

					{/* 예약 상품 */}
					<div className="space-y-2">
						<label className="block text-sm font-medium text-gray-700">프리세일 상품</label>
						<input
							type="text"
							placeholder="상품명 또는 ID로 검색"
							value={productSearchTerm}
							onChange={(e) => setProductSearchTerm(e.target.value)}
							disabled={isEditMode}
							className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 disabled:bg-gray-100 disabled:text-gray-500"
						/>
						<Select
							options={productOptions}
							value={productOptions.find((o) => Number(o.value) === Number(form.preSaleProductId)) ?? null}
							onChange={(opt: any) => setField('preSaleProductId', opt?.value != null ? Number(opt.value) : null)}
							isDisabled={isEditMode}
							placeholder="선택해주세요"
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
									// { value: Collaboration.COLLABORATED, label: '콜라보레이션' },
								]}
								value={[
									{ value: Collaboration.NORMAL, label: '노멀' },
									// { value: Collaboration.COLLABORATED, label: '콜라보레이션' },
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

						{/* 설명 */}
						{form.collaboration === Collaboration.COLLABORATED && (
							<div className="space-y-2 md:col-span-2">
								<label className="block text-sm font-medium text-gray-700">설명</label>
								<textarea
									value={form.description}
									onChange={(e) => setField('description', e.target.value)}
									className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500 h-28"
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
