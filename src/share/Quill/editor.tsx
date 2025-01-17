import React, { useEffect } from "react";
import { useQuill } from "react-quilljs";
import "quill/dist/quill.snow.css";
import styles from "./QuillEditor.module.scss";

// Props 타입 정의
interface QuillEditorProps {
	uid: string; // 고유 ID
	onQuillReady?: (quill: any) => void; // Quill 인스턴스 콜백
	initialContents?: any; // 초기 내용
	readOnly?: boolean; // 읽기 전용 여부
	placeholder?: string; // Placeholder 텍스트
}

const QuillEditor: React.FC<QuillEditorProps> = ({
	uid,
	onQuillReady = () => {},
	initialContents = [],
	readOnly = false,
	placeholder = "내용을 입력하세요...",
}) => {
	const { quill, quillRef } = useQuill({
		modules: {
			toolbar: readOnly
				? false // 읽기 전용일 경우 툴바 비활성화
				: {
						container: `#toolbar-${uid}`,
				  },
		},
		theme: "snow",
		placeholder,
		readOnly,
	});

	useEffect(() => {
		if (!quill) return;

		// Quill 이벤트 핸들러 등록
		quill.on("text-change", handleTextChange);
		quill.on("selection-change", handleSelectionChange);

		console.log(initialContents);
		// 초기 내용 설정
		if (initialContents) {
			quill.setContents(initialContents);
		}

		// Quill 인스턴스 전달
		onQuillReady(quill);

		return () => {
			// 이벤트 핸들러 제거
			quill.off("text-change", handleTextChange);
			quill.off("selection-change", handleSelectionChange);
		};
	}, [quill]);

	// initialContents 변경 감지
	useEffect(() => {
		if (initialContents && quill) {
			quill.setContents(initialContents);
		}
	}, [initialContents]);

	const handleTextChange = (delta: any, oldDelta: any, source: string) => {
		console.log("Text changed:", delta, oldDelta, source);
	};

	const handleSelectionChange = (range: any, oldRange: any, source: string) => {
		if (range) {
			console.log(`User selection: ${range.index}, length: ${range.length}`);
		} else {
			console.log("No selection in editor.");
		}
	};

	return (
		<div className={styles.editorContainer}>
			{/* 툴바 */}
			{!readOnly && (
				<div id={`toolbar-${uid}`} className={styles.toolbar}>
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
					</span>
					<span className="ql-formats">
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
			)}

			{/* 에디터 */}
			<div ref={quillRef} className={styles.editor} />
		</div>
	);
};

export default QuillEditor;
