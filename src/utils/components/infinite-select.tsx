import React from 'react';
import Select from 'react-select';

export type SelectOption<V extends string | number = string> = {
	value: V;
	label: string;
};

type Props<V extends string | number> = {
	options: SelectOption<V>[];
	value: SelectOption<V> | null;
	onChange: (opt: SelectOption<V> | null) => void;

	// infinite
	onLoadMore: () => void;
	hasMore: boolean;
	isLoading: boolean;

	placeholder?: string;
	isDisabled?: boolean;
};

export default function InfiniteSelect<V extends string | number>({
	options,
	value,
	onChange,
	onLoadMore,
	hasMore,
	isLoading,
	placeholder,
	isDisabled,
}: Props<V>) {
	return (
		<Select
			classNamePrefix="react-select"
			options={options}
			value={value}
			onChange={(opt) => onChange(opt as any)}
			placeholder={placeholder}
			isDisabled={isDisabled}
			isLoading={isLoading}
			// ✅ 메뉴가 스크롤 가능하도록(확실)
			maxMenuHeight={260}
			// ✅ 바닥 닿으면 다음 페이지 로드
			onMenuScrollToBottom={() => {
				if (!isLoading && hasMore) onLoadMore();
			}}
			noOptionsMessage={() => (isLoading ? '불러오는 중...' : '검색 결과 없음')}
		/>
	);
}
