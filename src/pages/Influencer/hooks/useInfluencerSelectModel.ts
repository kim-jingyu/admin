import { useMemo } from 'react';
import { useInfiniteInfluencers } from 'hooks/useInfiniteInfluencer';
import { buildInfluencerSelectProps } from '../helper/buildInfluencerSelectProps';

export type Option = { value: string | number | null; label: string };

export function useInfluencerSelectModel(args: {
	isEditMode: boolean;
	influencerSearchTerm: string;
	setInfluencerSearchTerm: (v: string) => void;
	influences: Array<{ influencerId: string; name: string }>;
	selectedInfluencerId: string;
	selectedItem?: { influencerId: string; name: string } | null;
}) {
	const { isEditMode, influencerSearchTerm, setInfluencerSearchTerm, influences, selectedInfluencerId, selectedItem } = args;

	const {
		items: influencerItems,
		load: loadInfluencers,
		hasMore: hasMoreInfluencers,
		loading: loadingInfluencers,
	} = useInfiniteInfluencers(influencerSearchTerm);

	// 1. 서버 검색 결과 옵션화
	const influencerOptions: Option[] = useMemo(
		() =>
			influencerItems.map((i) => ({
				value: i.influencerId,
				label: `${i.name} (ID: ${i.influencerId})`, // ✅ 상품과 동일하게 포맷팅
			})),
		[influencerItems],
	);

	// 2. 수정 모드 전용 옵션
	const editInfluencerOptions: Option[] = useMemo(() => {
		if (!isEditMode) return [];
		const first = influences[0];
		if (!first?.influencerId) return [];
		return [
			{
				value: first.influencerId,
				label: `${first.name} (ID: ${first.influencerId})`,
			},
		];
	}, [isEditMode, influences]);

	// ✅ 3. 선택된 값(Option)을 확정적으로 만든다 (이름 포함 로직)
	const selectedOption: Option | null = useMemo(() => {
		if (isEditMode) return editInfluencerOptions[0] ?? null;
		if (!selectedInfluencerId) return null;

		// A. 현재 검색 결과 리스트에서 찾기
		const found = influencerOptions.find((o) => String(o.value) === String(selectedInfluencerId));
		if (found) return found;

		// B. 검색 결과엔 없지만, 외부에서 넘겨받은 스냅샷(selectedItem)이 있다면 이름 복구
		if (selectedItem && String(selectedItem.influencerId) === String(selectedInfluencerId)) {
			return {
				value: selectedItem.influencerId,
				label: `${selectedItem.name} (ID: ${selectedItem.influencerId})`,
			};
		}

		// C. 정말 정보가 없을 때만 ID 표시 (Fallback)
		return { value: selectedInfluencerId, label: `ID: ${selectedInfluencerId}` };
	}, [isEditMode, editInfluencerOptions, influencerOptions, selectedInfluencerId, selectedItem]);

	// ✅ 4. options 리스트에 현재 선택 항목 강제 포함
	const selectOptions: Option[] = useMemo(() => {
		if (isEditMode) return editInfluencerOptions;
		if (!selectedOption) return influencerOptions;

		const exists = influencerOptions.some((o) => String(o.value) === String(selectedOption.value));
		return exists ? influencerOptions : [selectedOption, ...influencerOptions];
	}, [isEditMode, editInfluencerOptions, influencerOptions, selectedOption]);

	const serverProps = buildInfluencerSelectProps({
		enabled: !isEditMode,
		inputValue: influencerSearchTerm,
		setInputValue: setInfluencerSearchTerm,
		hasMore: hasMoreInfluencers,
		loadMore: loadInfluencers,
		shouldLoadOnOpen: () => influencerOptions.length === 0,
		loading: loadingInfluencers,
	});

	return {
		loading: loadingInfluencers,
		options: selectOptions,
		value: selectedOption,
		serverProps,
		rawItems: influencerItems,
	};
}
