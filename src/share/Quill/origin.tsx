import { VariableIcon } from "@heroicons/react/20/solid";
import styles from "components/Form/Editor/Quill/Basic/styles.module.scss";
import _ from "lodash";
import Quill from "quill";
import React, { useEffect, useRef } from "react";
import { useQuill } from "react-quilljs";

export const VARIABLE_BG_COLOR = "#ffcccc"; // 변수의 배경색

// Props의 타입을 명시적으로 정의합니다.
interface QuillOriginProps {
	uid: string;
	onQuillReady?: (quill: Quill) => void;
	initialContents?: any;
}

const QuillOrigin: React.FC<QuillOriginProps> = ({ uid, onQuillReady = () => {}, initialContents = null }) => {
	const { quill, quillRef } = useQuill({
		modules: {
			toolbar: {
				container: `#toolbar-${uid}`,
			},
		},
		bounds: `#editor-container-${uid}`,
	});

	useEffect(() => {
		console.log("!!!!!!!quill", initialContents);
		if (!quill) return;

		// Quill 에디터 초기화 및 이벤트 리스너 설정
		quill.on("text-change", handleTextChange);
		quill.on("selection-change", handleSelectionChange);

		// 초기 내용 설정
		if (initialContents) {
			quill.setContents(initialContents);
		}

		// onQuillReady 함수 호출 시 quill 인스턴스를 전달합니다.
		onQuillReady(quill);
	}, [quill, initialContents]);

	const handleTextChange = (delta, oldDelta, source) => {
		console.log("Text changed:", delta, oldDelta, source);
	};

	const handleSelectionChange = (range, oldRange, source) => {
		if (range) {
			console.log(`User selection: ${range.index}, length: ${range.length}`);
		} else {
			console.log("No selection in editor.");
		}
	};

	return (
		<div className={styles.customSize}>
			<div className="ql-snow p-2" id={`editor-container-${uid}`}>
				{/* Toolbar */}
				<div id={`toolbar-${uid}`}>
					<span className="ql-formats">
						<select className="ql-size">
							<option value="small"></option>
							<option selected></option>
							<option value="large"></option>
							<option value="huge"></option>
						</select>
					</span>
					<span className="ql-formats">
						<button className="ql-bold"></button>
						<button className="ql-italic"></button>
						<button className="ql-underline"></button>
						<select className="ql-color">
							<option value="black"></option>
							<option value="red"></option>
							<option value="green"></option>
							<option value="blue"></option>
							<option value="orange"></option>
							<option value="violet"></option>
							<option selected></option>
						</select>
					</span>
					<span className="ql-formats">
						<button className="ql-list" value="ordered"></button>
						<button className="ql-list" value="bullet"></button>
					</span>
					<span className="ql-formats">
						<button className="ql-link"></button>
						<button className="ql-image"></button>
					</span>
				</div>
				{/* Editor */}
				<div ref={quillRef} />
			</div>
		</div>
	);
};

export default QuillOrigin;
