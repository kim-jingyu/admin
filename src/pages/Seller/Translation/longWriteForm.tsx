// import { ArrowDownOnSquareIcon } from "@heroicons/react/24/outline";
// import Input from "components/Form/Input";
// import _ from "lodash";
// import React, { useEffect, useRef, useState } from "react";
// import { toast } from "react-toastify";
// import { randomString } from "utils/math";

// export const NAME_LIKE_FIELDS = ["이름", "name", "NAME"];

// const LongWriteForm = ({ userName = null, initialFormData, templateFields, dataFields = [], onDataChanged = (data) => { }, isForeignExample = false }) => {
//     const formDataRef = useRef({})
//     const quillsRef = useRef({})
//     const [refreshKey, setRefreshKey] = useState(randomString());

//     useEffect(() => {
//         console.log("[VariableWriteForm] useEffect [initialFormData]", initialFormData);
//         if (_.isNil(initialFormData)) {
//             return;
//         }
//         formDataRef.current = initialFormData;
//         Object.keys(initialFormData).forEach((key) => {
//             if (quillsRef.current[key]) {
//                 quillsRef.current[key].setContents(initialFormData[key]);
//             }
//         })
//         setRefreshKey(randomString());
//     }, [initialFormData])

//     useEffect(() => {
//         console.log("[VariableWriteForm] useEffect [templateFields]", templateFields)
//     }, [templateFields])

//     const onQuillReady = (key, quill) => {
//         console.log("[VariableWriteForm] onQuillReady", key, quill, initialFormData)
//         quillsRef.current[key] = quill;
//         if (_.isNil(initialFormData) || _.isEmpty(initialFormData)) {
//             return;
//         }
//         console.log("[VariableWriteForm] set contents", key, initialFormData[key])
//         quill.setContents(initialFormData[key]);
//     }

//     const onChange = (key, value) => {
//         console.log("[VariableWriteForm] onChange", key, value, formDataRef.current)
//         const newData = {
//             ...formDataRef.current,
//             [key]: value
//         }
//         formDataRef.current = newData;
//         onDataChanged(newData);
//     }

//     if (_.isNil(templateFields)) {
//         return null;
//     }
//     const txt = quillsRef.current[field.key]?.getText();
//     const isIntendedEmpty = txt === INTENDED_EMPTY_TEXT;

//     return (
//             <div key={field.key}>
//                 <div className="flex justify-between space-x-2">
//                     <div className="flex space-x-[1px] self-center mb-[2.5px]">
//                         <h1 className="font-semibold text-sm">
//                             {field.key}
//                         </h1>
//                         {!isIntendedEmpty ?
//                             <div className="self-center">
//                                 <div className="cursor-pointer" onClick={() => {
//                                     quillsRef.current[field.key].setText(INTENDED_EMPTY_TEXT);
//                                 }}>
//                                     <MinusCircleIcon className="size-4" />
//                                 </div>
//                             </div> :
//                             <div className="self-center">
//                                 <div className="cursor-pointer" onClick={() => {
//                                     quillsRef.current[field.key].setText();
//                                 }}>
//                                     <PlusCircleIcon className="size-4 align-middle" />
//                                 </div>
//                             </div>
//                         }
//                     </div>
//                     {!isIntendedEmpty &&
//                         <div className="cursor-pointer" onClick={() => {
//                             quillsRef.current[field.key].setText(exampleText);
//                         }}>
//                             <ArrowDownOnSquareIcon className="size-4" />
//                         </div>
//                     }
//                 </div>

//                 {!isIntendedEmpty ?
//                     <BasicQuillEditor
//                         placeholder={placeholder}
//                         onChange={(delta) => {
//                             onChange(field.key, delta.ops);
//                         }}
//                         onQuillReady={(quill) => onQuillReady(field.key, quill)}
//                     ></BasicQuillEditor>:
//                     <div className="shadow-sm ring-1 ring-inset ring-gray-300 py-1.5 rounded-md"></div>
//                 }
//             </div>
//     )
// }

// export default LongWriteForm;