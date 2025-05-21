import React from "react";
import DatePicker from "react-datepicker";
import "react-datepicker/dist/react-datepicker.css";

export const YearMonthPicker = ({ selectedDt, onDtChanged, placeholderText, ...otherProps }) => (
	<DatePicker
		selected={selectedDt}
		onChange={onDtChanged}
		dateFormat="yyyy-MM"
		showMonthYearPicker
		showFullMonthYearPicker
		showPopperArrow={false}
		className="w-50 h-10 rounded-md text-sm"
		placeholderText={placeholderText || "YYYY-MM"}
		{...otherProps}
	/>
);
