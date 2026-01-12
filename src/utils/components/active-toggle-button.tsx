import React, { useCallback, useMemo, useState } from 'react';

export const ActiveToggleButton = React.memo(function ActiveToggleButton(props: { isActive: boolean; loading?: boolean; onClick: () => void }) {
	const { isActive, loading, onClick } = props;
	return (
		<button
			type="button"
			disabled={loading}
			onClick={onClick}
			className={`px-3 py-2 rounded-md font-semibold transition-colors
        ${isActive ? 'bg-pink-400 text-white' : 'bg-gray-200 text-gray-700'}
        ${loading ? 'opacity-60 cursor-not-allowed' : ''}
      `}
		>
			{isActive ? '활성화' : '비활성화'}
		</button>
	);
});
