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
}) {
	const { isEditMode, influencerSearchTerm, setInfluencerSearchTerm, influences, selectedInfluencerId } = args;

	const {
		items: influencerItems,
		load: loadInfluencers,
		hasMore: hasMoreInfluencers,
		loading: loadingInfluencers,
	} = useInfiniteInfluencers(influencerSearchTerm);

	const influencerOptions: Option[] = useMemo(() => influencerItems.map((i) => ({ value: i.influencerId, label: i.name })), [influencerItems]);

	const editInfluencerOptions: Option[] = useMemo(() => {
		if (!isEditMode) return [];
		const first = influences[0];
		if (!first?.influencerId) return [];
		return [{ value: first.influencerId, label: first.name }];
	}, [isEditMode, influences]);

	const selectOptions: Option[] = useMemo(
		() => (isEditMode ? editInfluencerOptions : influencerOptions),
		[isEditMode, editInfluencerOptions, influencerOptions],
	);

	const selectValue: Option | null = useMemo(() => {
		if (isEditMode) return editInfluencerOptions[0] ?? null;
		return influencerOptions.find((o) => String(o.value) === String(selectedInfluencerId)) ?? null;
	}, [isEditMode, editInfluencerOptions, influencerOptions, selectedInfluencerId]);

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
		value: selectValue,
		serverProps,
	};
}
