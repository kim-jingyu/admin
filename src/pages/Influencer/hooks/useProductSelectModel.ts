// src/pages/Influencer/hooks/useProductSelectModel.ts
import { useMemo } from 'react';
import { useInfiniteProducts } from 'hooks/useInifiniteProduct';
import { buildProductSelectProps } from '../helper/buildProductSelectProps';

export type Option = { value: string | number | null; label: string };

type ProductItem = {
	preSaleProductId: number;
	product?: { name?: string };
};

export function useProductSelectModel(args: {
	isEditMode: boolean;

	productSearchTerm: string;
	setProductSearchTerm: (v: string) => void;

	// ✅ edit 모드에서 “조회된 상품 1개만 보여주기”용
	products: ProductItem[];

	selectedProductId: number | string | null;
}) {
	const { isEditMode, productSearchTerm, setProductSearchTerm, products, selectedProductId } = args;

	const { items: productItems, load: loadProducts, hasMore: hasMoreProducts, loading: loadingProducts } = useInfiniteProducts(productSearchTerm);

	// ✅ 등록 모드에서 서버검색 결과를 options로
	const productOptions: Option[] = useMemo(
		() =>
			productItems.map((p: any) => ({
				value: p.preSaleProductId,
				label: `${p.product?.name ?? '-'} (ID: ${p.preSaleProductId})`,
			})),
		[productItems],
	);

	// ✅ 수정 모드에서는 “조회된 상품(products[0])” 1개만 options로
	const editProductOptions: Option[] = useMemo(() => {
		if (!isEditMode) return [];
		const first = products?.[0];
		if (!first?.preSaleProductId) return [];
		return [
			{
				value: first.preSaleProductId,
				label: `${first.product?.name ?? '-'} (ID: ${first.preSaleProductId})`,
			},
		];
	}, [isEditMode, products]);

	const selectOptions: Option[] = useMemo(
		() => (isEditMode ? editProductOptions : productOptions),
		[isEditMode, editProductOptions, productOptions],
	);

	const selectValue: Option | null = useMemo(() => {
		if (isEditMode) return editProductOptions[0] ?? null;

		if (selectedProductId == null) return null;
		return productOptions.find((o) => Number(o.value) === Number(selectedProductId)) ?? null;
	}, [isEditMode, editProductOptions, productOptions, selectedProductId]);

	const serverProps = buildProductSelectProps({
		enabled: !isEditMode,

		inputValue: productSearchTerm,
		setInputValue: setProductSearchTerm,

		hasMore: hasMoreProducts,
		loadMore: loadProducts,
		shouldLoadOnOpen: () => productOptions.length === 0,

		loading: loadingProducts,
		noOptions: {
			loading: '불러오는 중...',
			notFound: '검색 결과가 없어요.',
			empty: '검색어를 입력해 주세요.',
		},
	});
	return {
		loading: loadingProducts,
		options: selectOptions,
		value: selectValue,
		serverProps,
		rawItems: productItems,
	};
}
