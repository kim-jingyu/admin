import { adminClient } from "apis/admin";
import { DEFAULT_LOCALE } from "common/constant";
import { URI } from "common/path";
import Card from "components/Card";
import Button from "components/Form/Button";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import ShortFieldViewer from "share/Editor/shortFieldViewer";
import ShortWriteForm from "share/Editor/shortWriteForm";
import { isEmptyOps } from "utils/helper";

const CategoryTranslation = () => {
	const { categoryId } = useParams();
	const navigate = useNavigate();
	const [categoryInfo, setCategoryInfo] = useState(null);
	const [translatedInfo, setTranslatedInfo] = useState({ name: "" }); // , imageUrl: ""
	const [isTranslationExists, setIsTranslationExists] = useState(false);

	useEffect(() => {
		if (_.isNil(categoryId) || _.isEmpty(categoryId)) {
			navigate(URI.CATEGORY_LIST);
		}
	}, []);

	useEffect(() => {
		fetchCategory();
		fetchCategoryTranslation();
	}, []);

	// ✅ 원본 카테고리 데이터 가져오기
	const fetchCategory = async () => {
		try {
			const response = await adminClient.get(`/categories/${categoryId}`);
			setCategoryInfo(response.data.data);
		} catch (error) {
			console.error(error);
			toast.error("원본 카테고리 데이터를 불러오는 데 실패했습니다.");
		}
	};

	// ✅ 번역된 카테고리 데이터 가져오기
	const fetchCategoryTranslation = async () => {
		try {
			const response = await adminClient.get(`/category-translations/${categoryId}/${DEFAULT_LOCALE}`);
			setTranslatedInfo({
				name: response.data.data.name || "",
				// imageUrl: response.data.data.translatedImageUrl || "",
			});
			setIsTranslationExists(true);
		} catch (error) {
			console.warn("번역 데이터가 존재하지 않습니다. 새로 생성해야 합니다.");
			setIsTranslationExists(false);
		}
	};

	// ✅ 데이터 저장 (POST or PUT 자동 선택)
	const onSave = async () => {
		if (isEmptyOps(translatedInfo.name)) {
			// || isEmptyOps(translatedInfo.imageUrl)
			toast.warn("모든 변수를 입력해주세요.");
			return false;
		}

		const data = {
			categoryId: parseInt(categoryId),
			locale: DEFAULT_LOCALE,
			name: translatedInfo.name,
			// imageUrl: translatedInfo.imageUrl,
		};

		try {
			if (isTranslationExists) {
				await adminClient.put(`/category-translations/${categoryId}/${DEFAULT_LOCALE}`, data);
				toast.success("번역 데이터가 성공적으로 업데이트되었습니다.");
			} else {
				await adminClient.post(`/category-translations`, data);
				toast.success("번역 데이터가 성공적으로 생성되었습니다.");
				setIsTranslationExists(true);
			}
			return true;
		} catch (error) {
			console.error(error);
			toast.error("변경사항 저장에 실패했습니다.");
			return false;
		}
	};

	// ✅ 폼 데이터 변경 감지 → `translatedInfo` 상태 업데이트
	const onFormDataChanged = (data) => {
		setTranslatedInfo((prev) => ({
			...prev,
			...data,
		}));
	};

	return (
		<>
			<Card>
				<div className="p-2 flex flex-col space-y-2">
					<div className="grid lg:grid-cols-2">
						{/* 원본 카테고리 정보 */}
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본 카테고리</div>
								<Card>
									<div className="p-2">
										<ShortFieldViewer field="name" value={categoryInfo?.name} withPapago={true} />
										{/* <ShortFieldViewer field="imageUrl" value={categoryInfo?.imageUrl} /> */}
									</div>
								</Card>
							</div>
						</div>

						{/* 번역본 */}
						<div className="p-2">
							<div>
								<div className="text-xl font-bold">번역본</div>
								<Card>
									<div className="p-2">
										<ShortWriteForm
											field="name"
											value={translatedInfo.name}
											placeholder={categoryInfo?.name}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
										{/* <ShortWriteForm
											field="imageUrl"
											value={translatedInfo.imageUrl}
											placeholder={categoryInfo?.imageUrl}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/> */}
									</div>
								</Card>
							</div>
						</div>
					</div>

					{/* 버튼 영역 */}
					<div className="flex justify-end space-x-2">
						<Button onButtonClicked={() => navigate(-1)}>뒤로가기</Button>
						<Button onButtonClicked={onSave}>저장</Button>
					</div>
				</div>
			</Card>
		</>
	);
};

export default CategoryTranslation;
