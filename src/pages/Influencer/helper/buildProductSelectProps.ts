type Meta = { action: string };

export function buildProductSelectProps(args: {
	enabled: boolean; 
	inputValue: string;
	setInputValue: (v: string) => void;

	hasMore: boolean;
	loadMore: () => void;

	shouldLoadOnOpen: () => boolean;

	loading: boolean;
	noOptions: {
		empty: string;
		notFound: string;
		loading: string;
	};
}) {
	const { enabled, inputValue, setInputValue, hasMore, loadMore, shouldLoadOnOpen, loading, noOptions } = args;

	if (!enabled) return {};
	return {
		inputValue,
		onInputChange: (value: string, meta: Meta) => {
			if (meta.action === 'input-change') {
				setInputValue(value);
				return value;
			}
			return inputValue;
		},
		filterOption: null as any, 
		onMenuOpen: () => {
			if (shouldLoadOnOpen()) loadMore();
		},
		onMenuScrollToBottom: () => {
			if (hasMore) loadMore();
		},
		noOptionsMessage: () => (loading ? noOptions.loading : inputValue ? noOptions.notFound : noOptions.empty),
	};
}
