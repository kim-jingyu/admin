import { adminClient } from "apis/admin";
import { commonClient } from "apis/common";
import QuillMadeArticle from "components/Article/QuillMade";
import Card from "components/Card";
import Button from "components/Form/Button";
import { useModal } from "components/Modal/Simple";
import _ from "lodash";
import Quill from "quill";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { assembleQuillContentsWithFields } from "share/Editor/helper";
import QuillWithVariable from "../../../share/Quill";
import QuillOrigin from "share/Quill/origin";
import { ProductData } from "share/Interface/product";
import ShortFieldViewer from "share/Editor/shortFieldViewer";
import { DEFAULT_LOCALE } from "common/constant";
import ShortWriteForm from "share/Editor/shortWriteForm";
import { isEmptyOps } from "utils/helper";

const ProductTranslation = () => {
	const { productId } = useParams();
	const navigate = useNavigate();
	const [productData, setProductData] = useState<ProductData>({});
	const [translationData, setTranslationData] = useState<ProductData>({});
	const [originQuill, setOriginQuill] = useState(null);
	const [transQuill, setTransQuill] = useState(null);
	const [previewHtml, setPreviewHtml] = useState("");
	const [translatedFields, setTranslatedFields] = useState([]);
	const { Modal: PreviewModal, openModal: openPreviewModal } = useModal();

	useEffect(() => {
		fetchProductData();
		fetchTranslationData();
	}, [productId]);

	const fetchProductData = async () => {
		try {
			const response = await commonClient.get(`/products/${productId}`);
			setProductData(response.data.data);
		} catch (error) {
			toast.error("원본 데이터를 불러오는 중 오류가 발생했습니다.");
		}
	};

	const fetchTranslationData = async () => {
		try {
			const response = await adminClient.get(`/product-translations/${productId}/${DEFAULT_LOCALE}`);
			const translationData = response.data.data;
			setTranslationData(translationData);
			setTranslatedFields([
				{ key: "name", translatedValue: translationData?.name },
				{ key: "description", translatedValue: translationData?.description },
			]);
		} catch (error) {
			toast.error("번역 데이터를 불러오는 중 오류가 발생했습니다.");
		}
	};

	const onFormDataChanged = (data) => {
		const newFields = translatedFields.map((field) => {
			const { key, translatedValue } = field;
			return {
				...field,
				translatedValue: data[key] ?? translatedValue,
			};
		});
		setTranslatedFields(newFields);
	};

	const handleSave = async () => {
		if (!transQuill) return;

		if (translatedFields.some((field) => field.translatedValue === "" || isEmptyOps(field.translatedValue))) {
			toast.warn("모든 변수를 입력해주세요.");
			return false;
		}
		const translationContents = transQuill.getContents();
		console.log(translationContents);
		const payload = {
			productId: parseInt(productId, 10),
			locale: DEFAULT_LOCALE,
			contents: translationContents.ops,
			name: translatedFields.find((item) => item.key === "name")?.translatedValue,
			description: translatedFields.find((item) => item.key === "description")?.translatedValue,
		};

		try {
			await adminClient.post(`/product-translations`, payload);
			toast.success("번역 내용이 성공적으로 저장되었습니다.");
		} catch (error) {
			toast.error("저장 중 오류가 발생했습니다.");
		}
	};

	const handlePreview = (quill, isTranslated) => {
		const contents = quill.getContents();
		// const formattedContents = assembleQuillContentsWithFields(contents, isTranslated);
		console.log(contents);
		// setPreviewHtml(contents.ops);
		// quill.setContents(newContents);
		setPreviewHtml(quill.getSemanticHTML());
		openPreviewModal();
	};

	return (
		<div className="p-4">
			<Card>
				<div className="p-2 flex flex-col space-y-2">
					<div className="grid lg:grid-cols-2">
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본</div>
								<Card>
									<div className="p-2">
										<ShortFieldViewer field="name" value={productData?.name} withPapago={true}></ShortFieldViewer>
										<ShortFieldViewer field="description" value={productData?.description} withPapago={true}></ShortFieldViewer>
									</div>
									<QuillOrigin uid="origin" onQuillReady={setOriginQuill} initialContents={productData?.contents} />
									<div className="flex justify-end mt-2">
										<Button onButtonClicked={() => handlePreview(originQuill, false)}>미리보기</Button>
									</div>
								</Card>
							</div>
						</div>
						<div className="p-2">
							<div>
								<div className="text-xl font-bold">번역본</div>
								<Card>
									<div className="p-2">
										<ShortWriteForm
											field="name"
											value={translationData?.name}
											placeholder={productData?.name}
											isForeignExample={true}
											onDataChanged={onFormDataChanged}
										/>
										<ShortWriteForm
											field="description"
											value={translationData?.description}
											placeholder={productData?.description}
											isForeignExample={true}
											onDataChanged={onFormDataChanged}
										/>
									</div>
									<QuillOrigin uid="trans" onQuillReady={setTransQuill} initialContents={translationData?.contents} />
									<div className="flex justify-end mt-2">
										<Button onButtonClicked={() => handlePreview(transQuill, true)}>미리보기</Button>
									</div>
								</Card>
							</div>
						</div>
					</div>

					{/* <div className="flex justify-end space-x-2">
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
					</div> */}
				</div>
				{/* 버튼 */}
				{/* <div className="flex justify-end mt-4 space-x-2"></div> */}
				<div className="flex justify-end space-x-2">
					<div>
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
					</div>
					<div>
						<Button onButtonClicked={handleSave}>저장</Button>
					</div>
				</div>
			</Card>

			<PreviewModal>
				<div>
					<QuillMadeArticle htmlText={previewHtml}></QuillMadeArticle>
				</div>
			</PreviewModal>
		</div>
	);
};

export default ProductTranslation;
