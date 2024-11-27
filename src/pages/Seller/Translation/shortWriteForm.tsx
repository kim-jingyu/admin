import { ArrowDownOnSquareIcon } from "@heroicons/react/24/outline";
import Input from "components/Form/Input";
import _ from "lodash";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { randomString } from "utils/math";

export const NAME_LIKE_FIELDS = ["이름", "name", "NAME"];

const ShortWriteForm = ({ field, value = "", placeholder = "", onDataChanged = (data) => {}, isForeignExample = false }) => {
	const formDataRef = useRef({});
	const [refreshKey, setRefreshKey] = useState(randomString());

	useEffect(() => {
    formDataRef.current = {[field]: value};
		console.log("[VariableWriteForm] useEffect [field]", field, placeholder);
	}, [field, placeholder]);

	const onChange = (key, value) => {
		console.log("[VariableWriteForm] onChange", key, value, formDataRef.current);
		const newData = {
			...formDataRef.current,
			[key]: value,
		};
		formDataRef.current = newData;
		console.log("@@@", formDataRef.current);
		onDataChanged(newData);
	};

	if (_.isNil(field) || _.isNil(placeholder)) {
		return null;
	}

	return (
		<div className="flex flex-col space-y-2" key={refreshKey}>
			<div key={field}>
				<div className="flex justify-between">
					<h1 className="font-semibold text-sm mb-[2.5px]">{field}</h1>
					{/* <div className="cursor-pointer" onClick={() => {
                        onChange(field.key, exampleText);
                    }}> */}
					{/* <ArrowDownOnSquareIcon className="size-4" /> */}
				</div>
				<Input
					placeholder={placeholder}
					onChange={(v) => {
						onChange(field, v);
					}}
					// value={value}
					value={formDataRef.current[field]}
					// buttonLabel="가져오기"
				></Input>
			</div>
		</div>
	);
};

export default ShortWriteForm;
