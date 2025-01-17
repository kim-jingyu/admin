import React, { useEffect, useState } from "react";
import Input from "components/Form/Input";

interface ShortWriteFormProps {
	field: string;
	value?: string;
	placeholder?: string;
	showFieldLabel?: boolean;
	onDataChanged?: (data: Record<string, string>) => void;
}

const ShortWriteForm: React.FC<ShortWriteFormProps> = ({ field, value = "", placeholder = "", showFieldLabel = false, onDataChanged = () => {} }) => {
	const [inputValue, setInputValue] = useState(value);

	// 외부에서 `value`가 변경될 때 내부 상태를 동기화
	useEffect(() => {
		setInputValue(value || "");
	}, [value]);

	const handleChange = (newValue: string) => {
		setInputValue(newValue);
		// 상위 컴포넌트에 전달
		onDataChanged({ [field]: newValue });
	};

	if (!field) return null;

	return (
		<div className="flex flex-col space-y-2">
			{showFieldLabel && field && <h1 className="font-semibold text-sm">{field}</h1>}
			<Input value={inputValue} placeholder={placeholder} onChange={handleChange} />
		</div>
	);
};

export default ShortWriteForm;
