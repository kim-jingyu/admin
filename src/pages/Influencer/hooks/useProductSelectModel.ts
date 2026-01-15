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
	products: ProductItem[];
	selectedProductId: number | string | null;
	selectedItem?: ProductItem | null;
}) {
	const { isEditMode, productSearchTerm, setProductSearchTerm, products, selectedProductId, selectedItem } = args;

	const { items: productItems, load: loadProducts, hasMore: hasMoreProducts, loading: loadingProducts } = useInfiniteProducts(productSearchTerm);

	// 1. 서버 검색 결과 옵션화 (불필요한 any 제거 및 타입 안정성)
	const productOptions: Option[] = useMemo(
		() =>
			productItems.map((p) => ({
				value: p.preSaleProductId,
				label: `${p.product?.name ?? '-'} (ID: ${p.preSaleProductId})`,
			})),
		[productItems],
	);

	// 2. 수정 모드 전용 옵션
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

	// ✅ 3. 선택된 값(Option)을 확정적으로 만든다
	const selectValue: Option | null = useMemo(() => {
		if (isEditMode) return editProductOptions[0] ?? null;
		if (selectedProductId == null) return null;

		// A. 현재 검색 결과 리스트에서 찾기
		const found = productOptions.find((o) => Number(o.value) === Number(selectedProductId));
		if (found) return found;

		// ✅ B. 검색 결과에 없더라도, 외부에서 전달받은 selectedItem(스냅샷)이 있다면 해당 이름 사용
		if (selectedItem && Number(selectedItem.preSaleProductId) === Number(selectedProductId)) {
			return {
				value: selectedItem.preSaleProductId,
				label: `${selectedItem.product?.name ?? '-'} (ID: ${selectedItem.preSaleProductId})`,
			};
		}

		return { value: selectedProductId, label: `ID: ${selectedProductId}` };
	}, [isEditMode, editProductOptions, productOptions, selectedProductId, selectedItem]);

	// ✅ 4. options 리스트에 현재 선택된 값이 포함되도록 보장
	const selectOptions: Option[] = useMemo(() => {
		if (isEditMode) return editProductOptions;
		if (!selectValue) return productOptions;

		const exists = productOptions.some((o) => Number(o.value) === Number(selectValue.value));
		return exists ? productOptions : [...productOptions];
	}, [isEditMode, editProductOptions, productOptions, selectValue]);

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
