import { adminClient } from "apis/admin";
import { commonClient } from "apis/common";
import Card from "components/Card";
import { URI } from "constant/path";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { isEmptyOps } from "utils/helper";
import Button from "components/Form/Button";
import QuillWithVariable from "../../../share/Quill";
import Quill from "quill";
import { assembleQuillContentsWithFields } from "share/Editor/helper";
import ShortFieldViewer from "share/Editor/shortFieldViewer";
import ShortWriteForm from "share/Editor/shortWriteForm";
import { useModal } from "components/Modal/Simple";
import QuillMadeArticle from "components/Article/QuillMade";

const ProductTranslation = () => {
	const { productId } = useParams();
	const [translated, setTranslated] = useState("");
	const navigate = useNavigate();
	// const [originQuill] = useState(new Quill(document.createElement('div')));
	// const [transQuill] = useState(new Quill(document.createElement('div')));
	const [productData, setProductData] = useState<any>({});
	const [productTranslation, setProductTranlation] = useState<any>({});
	const [originContents, setOriginContents] = useState([]);
	const [translatedContents, setTranslatedContents] = useState([]);
	// const [initialFormData, setInitialFormData] = useState({});
	const [originQuill, setOriginQuill] = useState(null);
	const [transQuill, setTransQuill] = useState(null);
	const [previewHtml, setPreviewHtml] = useState("");
	const { Modal: PreviewModal, openModal: openPreviewModal, closeModal: closePreviewModal } = useModal({});

	const [previewQuill, setPreviewQuill] = useState(new Quill(document.createElement("div")));

	useEffect(() => {
		fetchProduct();
		fetchProductTranslation();
	}, [productId]);

	useEffect(() => {
		if (_.isNil(productData) || _.isNil(productData.contents)) {
			return;
		}
		if (_.isNil(originQuill)) {
			return;
		}
		const contents = productData.contents;
		console.log("!!!!1", contents);
		setOriginContents(contents);
		console.log("[SET ORIGIN CONTENT BY UPDATE]", productData.contents);
		originQuill.setContents(productData.contents);
	}, [productData]);

	useEffect(() => {
		if (_.isNil(productTranslation) || _.isNil(productTranslation.contents)) {
			return;
		}
		if (_.isNil(transQuill)) {
			return;
		}
		const contents = productTranslation.contents;
		console.log("!!!!2", contents);
		setTranslatedContents(contents);
		console.log("[SET TRANS CONTENT BY UPDATE]", productTranslation.contents);
		transQuill.setContents(productTranslation.contents);
	}, [productTranslation]);

	const fetchProduct = async () => {
		const ret = await commonClient.get(`/products/${productId}`);
		setProductData(ret.data.data);
		// const contents = ret.data.data.contents;
		// console.log("!!!!1", contents);
		// setOriginContents(contents);
	};
	
	const fetchProductTranslation = async () => {
		const ret = await commonClient.get(`/product-translations/${productId}`, { params: { locale: "jp" } });
		setProductTranlation(ret.data.data);
		// const contents = ret.data.data.contents;
		// console.log("!!!!2", contents);
		// setTranslatedContents(contents);
	};

	const onSave = async () => {
		// if (translatedFields.some((field) => field.translatedValue === "" || isEmptyOps(field.translatedValue))) {
		// 	toast.warn("모든 변수를 입력해주세요.");
		// 	return false;
		// }

		// const originContents = originQuill.getContents();
		const transContents = transQuill.getContents();

		const data = {
			productId: parseInt(productId),
			locale: "ja",
			name: "",
			description: "",
			contents: transContents,
		};
		// put
		try {
			const ret = await adminClient.put(`/product-translations/${productId}`, data);
			console.log(ret);
			toast.success("저장이 완료되었습니다.");
			return true;
		} catch (e) {
			console.error(e);
			toast.error("변경사항 저장에 실패했습니다.");
			return false;
		}
	};

	// const onOriginQuillReady = (quill) => {
	// 	console.log("[ON ORIGIN QUILL READY]", quill, productData);
	// 	setOriginQuill(quill);
	// };

	const createAndSetPreviewHtml = (contents, isTranslated) => {
		// const fields = variableTableData;
		// const shortFields = fields.map((elm) => ({ ...elm, type: PrescriptionTemplateFieldType.SHORT })); // because just table data. so, type is short
		const newContents = assembleQuillContentsWithFields(contents, isTranslated);
		console.log("[createAndSetPreviewHtml] newContents", newContents);
		previewQuill.setContents(newContents);
		setPreviewHtml(previewQuill.getSemanticHTML());
	};

	return (
		<>
			<Card>
				<div className="p-2 flex flex-col space-y-2">
					<div className="grid lg:grid-cols-2">
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본</div>
								<Card>
									{/* <div className="p-2">
										<ShortFieldViewer field="name" value={sellerInfo?.name} withPapago={true}></ShortFieldViewer>
										<ShortFieldViewer field="description" value={sellerInfo?.description} withPapago={true}></ShortFieldViewer>
									</div> */}

									<QuillWithVariable uid={"origin"}></QuillWithVariable>
									<div className="flex justify-end me-2 mb-2">
										<div>
											<Button
												onButtonClicked={() => {
													createAndSetPreviewHtml(originQuill.getContents(), false);
													openPreviewModal();
												}}>
												미리보기
											</Button>
										</div>
									</div>
								</Card>
							</div>
						</div>
						<div className="p-2">
							<div>
								<div className="text-xl font-bold">번역본</div>
								<Card>
									{/* <div className="p-2">
										<ShortWriteForm
											field="name"
											value={sellerInfo?.translatedName}
											placeholder={sellerInfo?.name}
											isForeignExample={true}
											onDataChanged={onFormDataChanged}
										/>
										<ShortWriteForm
											field="description"
											value={sellerInfo?.translatedDescription}
											placeholder={sellerInfo?.description}
											isForeignExample={true}
											onDataChanged={onFormDataChanged}
										/>
									</div> */}

									<QuillWithVariable uid={"trans"}></QuillWithVariable>
									<div className="flex justify-end me-2 mb-2">
										<div>
											<Button
												onButtonClicked={() => {
													createAndSetPreviewHtml(transQuill.getContents(), true);
													openPreviewModal();
												}}>
												미리보기
											</Button>
										</div>
									</div>
								</Card>
							</div>
						</div>
					</div>

					{/* <div className="mb-2 px-2">
						<h1 className="text-lg font-semibold">미리보기</h1>
						<Card>
							<div className="p-2">
								<QuillMadeArticle htmlText={previewHtml}></QuillMadeArticle>
							</div>
						</Card>
					</div> */}
					<div className="flex justify-end space-x-2">
						<div>
							<Button
								onButtonClicked={() => {
									navigate(-1);
								}}>
								뒤로가기
							</Button>
						</div>
						<div>
							<Button onButtonClicked={onSave}>저장</Button>
						</div>
					</div>
				</div>
			</Card>
			<PreviewModal>
				<div>
					<QuillMadeArticle htmlText={previewHtml}></QuillMadeArticle>
				</div>
			</PreviewModal>
		</>
	);
};

export default ProductTranslation;
