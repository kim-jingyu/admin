import authClient from "apis/auth";
import { commonClient } from "apis/common";
import Card from "components/Card";
import { URI } from "common/path";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { isEmptyOps } from "utils/helper";
import ShortFieldViewer from "../../../share/Editor/shortFieldViewer";
import ShortWriteForm from "../../../share/Editor/shortWriteForm";
import Button from "components/Form/Button";
import { DEFAULT_LOCALE } from "common/constant";
import LongWriteForm from "share/Editor/longWriteForm";

const SellerTranslation = () => {
	const { sellerId } = useParams();
	const navigate = useNavigate();
	const [sellerInfo, setSellerInfo] = useState(null);
	const [translatedFields, setTranslatedFields] = useState([]);
	const [initialFormData, setInitialFormData] = useState({});

	useEffect(() => {
		if (_.isNil(sellerId) || _.isEmpty(sellerId)) {
			navigate(URI.SELLER_LIST);
		}
	}, []);

	useEffect(() => {
		fetchSeller();
	}, []);

	const fetchSeller = async () => {
		const ret = await commonClient.get(`/sellers/${sellerId}/translation`);
		setSellerInfo(ret.data.data);
		// setTranslatedContents(translated_contents);
		// createAndUpdateHtmlPreview(fields, translated_contents);
	};

	useEffect(() => {
		if (_.isNil(sellerInfo)) {
			return;
		}
		const formData = {};
		formData["name"] = sellerInfo.name;
		formData["description"] = sellerInfo.description;

		setInitialFormData(formData);

		const { name, description, translatedName, translatedDescription } = sellerInfo;
		setTranslatedFields([
			{ key: "name", translatedValue: translatedName },
			{ key: "description", translatedValue: translatedDescription },
		]);
	}, [sellerInfo]);

	useEffect(() => {
		console.log("Updated translatedFields:", translatedFields);
	}, [translatedFields]);

	const onSave = async () => {
		console.log(translatedFields);
		if (!translatedFields || translatedFields.some((field) => field.translatedValue === "" || isEmptyOps(field.translatedValue))) {
			toast.warn("모든 변수를 입력해주세요.");
			return false;
		}
		const data = {
			sellerId: parseInt(sellerId),
			locale: DEFAULT_LOCALE,
			name: translatedFields.find((item) => item.key === "name")?.translatedValue,
			description: translatedFields.find((item) => item.key === "description")?.translatedValue,
		};
		console.log(data);
		// put
		try {
			const ret = await authClient.put(`/seller-translations/sellers/${sellerId}`, data);
			console.log(ret);
			toast.success("저장이 완료되었습니다.");
			return true;
		} catch (e) {
			console.error(e);
			toast.error("변경사항 저장에 실패했습니다.");
			return false;
		}
	};
	const onFormDataChanged = (data) => {
		setTranslatedFields((prevFields) => {
			console.log("@@@", prevFields);
			if (!prevFields || prevFields.length === 0) {
				return prevFields;
			}
			return prevFields.map((field) => ({
				...field,
				translatedValue: data[field.key] ?? field.translatedValue,
			}));
		});
	};

	// const onFormDataChanged = (data) => {
	// 	console.log("@@@", translatedFields, !translatedFields || translatedFields.length == 0);
	// 	console.log("###", data);
	// 	if (!translatedFields || translatedFields.length === 0) {
	// 		return;
	// 	}
	// 	const newFields = translatedFields.map((field) => {
	// 		const { key, translatedValue } = field;
	// 		return {
	// 			...field,
	// 			translatedValue: data[key] ?? translatedValue,
	// 		};
	// 	});
	// 	console.log("!!!", translatedFields, newFields, data);
	// 	setTranslatedFields(newFields);
	// };

	return (
		<>
			<Card>
				<div className="p-2 flex flex-col space-y-2">
					<div className="grid lg:grid-cols-2">
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본</div>
								<Card>
									<div className="p-2">
										<ShortFieldViewer field="name" value={sellerInfo?.name} withPapago={true}></ShortFieldViewer>
										<ShortFieldViewer field="description" value={sellerInfo?.description} withPapago={true}></ShortFieldViewer>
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
											value={sellerInfo?.translatedName}
											placeholder={sellerInfo?.name}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
										<ShortWriteForm
											field="description"
											value={sellerInfo?.translatedDescription}
											placeholder={sellerInfo?.description}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
									</div>
								</Card>
							</div>
						</div>
					</div>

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
		</>
	);
};

export default SellerTranslation;
