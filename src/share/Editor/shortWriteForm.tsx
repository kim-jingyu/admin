import React, { useEffect, useState } from 'react';
import Input from 'components/Form/Input';
import { ArrowDownOnSquareIcon } from '@heroicons/react/20/solid';
import Textarea from 'components/Form/Textarea';

interface ShortWriteFormProps {
	field: string;
	label?: string;
	value?: string;
	placeholder?: string;
	showFieldLabel?: boolean;
	showCopyButton?: boolean;
	onDataChanged?: (data: Record<string, string>) => void;
}

const ShortWriteForm: React.FC<ShortWriteFormProps> = ({
	field,
	label,
	value = '',
	placeholder = '',
	showFieldLabel = false,
	showCopyButton = false,
	onDataChanged = () => {},
}) => {
	const [inputValue, setInputValue] = useState(value);

	// 외부에서 `value`가 변경될 때 내부 상태를 동기화
	useEffect(() => {
		setInputValue(value || '');
	}, [value]);

	const handleChange = (newValue: string) => {
		setInputValue(newValue);
		// 상위 컴포넌트에 전달
		onDataChanged({ [field]: newValue });
	};

	if (!field) return null;

	return (
		<div className="flex flex-col space-y-2">
			<div className="flex justify-between space-x-2">
				{showFieldLabel && (label || field) && <h1 className="font-semibold text-sm">{label || field}</h1>}
				{showCopyButton && (
					<div
						className="cursor-pointer"
						onClick={() => {
							handleChange(placeholder);
						}}
					>
						<ArrowDownOnSquareIcon className="size-4" />
					</div>
				)}
			</div>
			<Textarea
				value={inputValue}
				placeholder={placeholder}
				onChange={handleChange}
				resizable={true}
			/>
		</div>
	);
};

export default ShortWriteForm;
