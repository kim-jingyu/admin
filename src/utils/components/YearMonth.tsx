import InputUpperLabel from "components/Form/Input/Label/InputUpper";
import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

type YearMonthPickerProps = {
	upperLabel?: string;
	selectedDt: Date | null;
	onDtChanged: (date: Date) => void;
	placeholderText?: string;
};

export const YearMonthPicker: React.FC<YearMonthPickerProps> = ({ upperLabel, selectedDt, onDtChanged, placeholderText, ...otherProps }) => (
	<>
		{upperLabel && <InputUpperLabel>{upperLabel}</InputUpperLabel>}
		<DatePicker
			selected={selectedDt}
			onChange={onDtChanged}
			dateFormat="yyyy-MM"
			showMonthYearPicker
			showPopperArrow={false}
			className="w-50 h-10 rounded-md text-sm"
			placeholderText={placeholderText || "YYYY-MM"}
			{...otherProps}
		/>
	</>
);
