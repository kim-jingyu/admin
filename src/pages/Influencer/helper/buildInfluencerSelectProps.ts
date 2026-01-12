
type Meta = { action: string };

export function buildInfluencerSelectProps(args: {
	enabled: boolean; // !isEditMode
	inputValue: string;
	setInputValue: (v: string) => void;

	hasMore: boolean;
	loadMore: () => void;
	loading?: boolean;
	shouldLoadOnOpen: () => boolean;
}) {
	const { enabled, inputValue, setInputValue, hasMore, loadMore, shouldLoadOnOpen, loading } = args;
	if (!enabled) return {}; 
	return {
		inputValue,
		onInputChange: (value: string, meta: Meta) => {
			if (meta.action === 'input-change') setInputValue(value);
			return value;
		},
		filterOption: null as any,
		onMenuOpen: () => {
			if (shouldLoadOnOpen()) loadMore();
		},
		onMenuScrollToBottom: () => {
			if (hasMore) loadMore();
		},
		isLoading: loading,
	};
}
