import { adminClient } from "apis/admin";
import { commonClient } from "apis/common";
import Card from "components/Card";
import Button from "components/Form/Button";
import { useModal } from "components/Modal/Simple";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ShortFieldViewer from "share/Editor/shortFieldViewer";
import ShortWriteForm from "share/Editor/shortWriteForm";
import { DEFAULT_LOCALE } from "common/constant";
import QuillMadeArticle from "components/Article/QuillMade";
import QuillOrigin from "share/Quill/origin";

const ProductTranslation = () => {
	const { productId } = useParams();
	const navigate = useNavigate();
	const [productData, setProductData] = useState(null);
	const [translatedFields, setTranslatedFields] = useState([]);
	const [translatedOptions, setTranslatedOptions] = useState([]);
	const [translatedContents, setTranslatedContents] = useState("");

	const [originalContents, setOriginalContents] = useState(null);
	const [quillEditor, setQuillEditor] = useState(null);

	useEffect(() => {
		fetchProductData();
		fetchTranslationData();
	}, [productId]);

	const fetchProductData = async () => {
		try {
			const response = await commonClient.get(`/products/${productId}`);
			const product = response.data.data;

			setProductData(product);

			setTranslatedFields([
				{ key: "name", original: product.name, translatedValue: "" },
				{ key: "description", original: product.description, translatedValue: "" },
			]);

			setOriginalContents(product.contents);

			const options = product.options.map((option) => ({
				optionId: option.optionId,
				name: option.name,
				translatedName: "",
				values: option.values.map((value) => ({
					valueId: value.valueId,
					value: value.value,
					translatedValue: "",
				})),
			}));
			setTranslatedOptions(options);
		} catch (error) {
			toast.error("원본 데이터를 불러오는 중 오류가 발생했습니다.");
		}
	};

	const fetchTranslationData = async () => {
		try {
			const response = await adminClient.get(`/product-translations/${productId}/${DEFAULT_LOCALE}`);
			const translationData = response.data.data || {};

			setTranslatedFields((prev) =>
				prev.map((field) => ({
					...field,
					translatedValue: translationData[field.key] || "",
				}))
			);

			setTranslatedContents(translationData.contents || "");
		} catch (error) {
			toast.warn("번역 데이터를 불러오지 못했습니다.");
		}
	};

	const handleSave = async () => {
		if (translatedFields.some((field) => !field.translatedValue)) {
			toast.warn("모든 필드를 입력해주세요.");
			return;
		}

		const payload = {
			productId: parseInt(productId, 10),
			locale: DEFAULT_LOCALE,
			name: translatedFields.find((field) => field.key === "name")?.translatedValue,
			description: translatedFields.find((field) => field.key === "description")?.translatedValue,
			contents: quillEditor?.getContents(),
			options: translatedOptions.map((option) => ({
				optionId: option.optionId,
				translatedName: option.translatedName,
				values: option.values.map((value) => ({
					valueId: value.valueId,
					translatedValue: value.translatedValue,
				})),
			})),
		};

		try {
			await adminClient.post(`/product-translations`, payload);
			toast.success("번역 내용이 성공적으로 저장되었습니다.");
		} catch (error) {
			toast.error("저장 중 오류가 발생했습니다.");
		}
	};

	const onFieldTranslationChanged = (key, value) => {
		setTranslatedFields((prev) => prev.map((field) => (field.key === key ? { ...field, translatedValue: value } : field)));
	};

	const onOptionTranslationChanged = (optionId, field, value) => {
		setTranslatedOptions((prevOptions) => prevOptions.map((option) => (option.optionId === optionId ? { ...option, [field]: value } : option)));
	};

	const onOptionValueTranslationChanged = (optionId, valueId, value) => {
		setTranslatedOptions((prevOptions) =>
			prevOptions.map((option) =>
				option.optionId === optionId
					? {
							...option,
							values: option.values.map((val) => (val.valueId === valueId ? { ...val, translatedValue: value } : val)),
					  }
					: option
			)
		);
	};

	return (
		<div className="p-4">
			<Card>
				<div className="p-2 flex flex-col space-y-4">
					{/* 상품 번역 */}
					<div className="grid lg:grid-cols-2 gap-4">
						{/* 원본 */}
						<div>
							<h2 className="text-xl font-bold">상품 원본</h2>
							<Card>
								<div className="p-2">
									{translatedFields.map((field) => (
										<ShortFieldViewer key={field.key} field={field.key} value={field.original} />
									))}
									{/* <QuillEditor uid="original" readOnly={true} initialContents={originalContents} /> */}
									<QuillOrigin uid="original" onQuillReady={setQuillEditor} initialContents={productData?.contents} />
								</div>
							</Card>
						</div>
						{/* 번역 */}
						<div>
							<h2 className="text-xl font-bold">상품 번역</h2>
							<Card>
								<div className="p-2">
									{translatedFields.map((field) => (
										<ShortWriteForm
											key={field.key}
											field={field.key}
											value={field.translatedValue}
											placeholder={field.original}
											onDataChanged={(value) => onFieldTranslationChanged(field.key, value)}
										/>
									))}
									{/* <QuillEditor uid="translated" onQuillReady={setQuillEditor} initialContents={translatedContents} /> */}
									<QuillOrigin uid="trans" onQuillReady={setQuillEditor} initialContents={translatedContents} />
								</div>
							</Card>
						</div>
					</div>

					{/* 옵션 번역 */}
					<div>
						<h2 className="text-xl font-bold">옵션 번역</h2>
						{translatedOptions.map((option) => (
							<Card key={option.optionId} className="mb-4">
								<div className="p-2">
									<ShortWriteForm
										field={`option-${option.optionId}`}
										value={option.translatedName}
										placeholder={option.name}
										onDataChanged={(value) => onOptionTranslationChanged(option.optionId, "translatedName", value)}
									/>
									{option.values.map((value) => (
										<div key={value.valueId} className="pl-4">
											<ShortWriteForm
												field={`value-${value.valueId}`}
												value={value.translatedValue}
												placeholder={value.value}
												onDataChanged={(val) => onOptionValueTranslationChanged(option.optionId, value.valueId, val)}
											/>
										</div>
									))}
								</div>
							</Card>
						))}
					</div>

					{/* 저장 버튼 */}
					<div className="flex justify-end space-x-2">
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
						<Button onButtonClicked={handleSave}>저장</Button>
					</div>
				</div>
			</Card>
		</div>
	);
};

export default ProductTranslation;
