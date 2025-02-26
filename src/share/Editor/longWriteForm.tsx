import { MinusCircleIcon, PlusCircleIcon } from "@heroicons/react/20/solid";
import { ArrowDownOnSquareIcon } from "@heroicons/react/24/outline";
import BasicQuillEditor from "components/Form/Editor/Quill/Basic";
import Input from "components/Form/Input";
import _ from "lodash";
import React, { useEffect, useRef, useState } from "react";
import { toast } from "react-toastify";
import { INTENDED_EMPTY_TEXT } from "utils/helper";
import { randomString } from "utils/math";

export const NAME_LIKE_FIELDS = ["이름", "name", "NAME"];

const LongWriteForm = ({
	field,
	value = "",
	// initialFormData = {},
	placeholder = "",
	onDataChanged = (data) => {},
	showFieldLabel = false,
	showCopyButton = false,
	isForeignExample = false,
}) => {
	const formDataRef = useRef({});
	const quillsRef = useRef({});
	const [refreshKey, setRefreshKey] = useState(randomString());

	useEffect(() => {
		console.log("[LongWriteForm] useEffect [initialFormData]", value);
		if (quillsRef.current[field]) {
			// quillsRef.current[field].setContents(value);
			quillsRef.current[field].setText(value);
		}
		// if (_.isNil(initialFormData)) {
		// 	return;
		// }
		// formDataRef.current = initialFormData;
		// Object.keys(initialFormData).forEach((key) => {
		// 	if (quillsRef.current[key]) {
		// 		quillsRef.current[key].setContents(initialFormData[key]);
		// 	}
		// });
		// setRefreshKey(randomString());
	}, [value]);

	useEffect(() => {
		console.log("[LongWriteForm] useEffect [fields]", field);
	}, [field]);

	const onQuillReady = (key, quill) => {
		console.log("[LongWriteForm] onQuillReady", key, quill, value);
		quillsRef.current[key] = quill;
		if (_.isNil(value) || _.isEmpty(value)) {
			return;
		}
		console.log("[LongWriteForm] set contents", key, value);
		quill.setContents(value);
	};

	const onChange = (key, value) => {
		console.log("[LongWriteForm] onChange", key, value, formDataRef.current);
		const newData = {
			...formDataRef.current,
			[key]: value,
		};
		formDataRef.current = newData;
		onDataChanged(newData);
	};

	if (_.isNil(field)) {
		return null;
	}

	const txt = quillsRef.current[field]?.getText();
	const isIntendedEmpty = txt === INTENDED_EMPTY_TEXT;

	return (
		<div key={field}>
			<div className="flex justify-between space-x-2">
				<div className="flex space-x-[1px] self-center mb-[2.5px]">
					{showFieldLabel && <h1 className="font-semibold text-sm">{field}</h1>}
					{!isIntendedEmpty ? (
						<div className="self-center">
							<div
								className="cursor-pointer"
								onClick={() => {
									quillsRef.current[field].setText(INTENDED_EMPTY_TEXT);
								}}>
								{/* <MinusCircleIcon className="size-4" /> */}
							</div>
						</div>
					) : (
						<div className="self-center">
							<div
								className="cursor-pointer"
								onClick={() => {
									quillsRef.current[field].setText();
								}}>
								{/* <PlusCircleIcon className="size-4 align-middle" /> */}
							</div>
						</div>
					)}
				</div>
				{!isIntendedEmpty && showCopyButton && (
					<div
						className="cursor-pointer"
						onClick={() => {
							quillsRef.current[field].setText(placeholder);
						}}>
						<ArrowDownOnSquareIcon className="size-4" />
					</div>
				)}
			</div>

			{!isIntendedEmpty ? (
				<BasicQuillEditor
					placeholder={placeholder}
					onChange={(delta) => {
						onChange(field, delta.ops);
					}}
					onQuillReady={(quill) => onQuillReady(field, quill)}></BasicQuillEditor>
			) : (
				<div className="shadow-sm ring-1 ring-inset ring-gray-300 py-1.5 rounded-md"></div>
			)}
		</div>
	);
};

export default LongWriteForm;
