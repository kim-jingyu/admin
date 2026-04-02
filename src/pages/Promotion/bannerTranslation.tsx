import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import { URI } from 'common/path';
import _ from 'lodash';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';
import { isEmptyOps } from 'utils/helper';
import ShortFieldViewer from 'share/Editor/shortFieldViewer';
import ShortWriteForm from 'share/Editor/shortWriteForm';
import Button from 'components/Form/Button';
import { DEFAULT_LOCALE } from 'common/constant';

const BannerTranslationPage = () => {
	const { bannerId } = useParams();
	const navigate = useNavigate();
	const [bannerInfo, setBannerInfo] = useState(null);
	const [translatedInfo, setTranslatedInfo] = useState({ title: '', description: '', buttonText: '' });
	const [isTranslationExists, setIsTranslationExists] = useState(false);

	useEffect(() => {
		if (_.isNil(bannerId) || _.isEmpty(bannerId)) {
			navigate(URI.BANNER_LIST);
		}
	}, []);

	useEffect(() => {
		fetchBanner();
		fetchBannerTranslation();
	}, []);

	// ✅ 원본 배너 데이터 가져오기
	const fetchBanner = async () => {
		try {
			const response = await authClient.get(`/banners/${bannerId}`);
			setBannerInfo(response.data.data);
		} catch (error) {
			console.error(error);
			toast.error('원본 배너 데이터를 불러오는 데 실패했습니다.');
		}
	};

	// ✅ 번역된 배너 데이터 가져오기
	const fetchBannerTranslation = async () => {
		try {
			const response = await authClient.get(`/banner-translations/${bannerId}/${DEFAULT_LOCALE}`);
			setTranslatedInfo({
				title: response.data.data.title || '',
				description: response.data.data.description || '',
				buttonText: response.data.data.buttonText || '',
			});
			setIsTranslationExists(true);
		} catch (error) {
			console.warn('번역 데이터가 존재하지 않습니다. 새로 생성해야 합니다.');
			setIsTranslationExists(false);
		}
	};

	// ✅ 데이터 저장 (POST or PUT 자동 선택)
	const onSave = async () => {
		if (isEmptyOps(translatedInfo.title) || isEmptyOps(translatedInfo.description) || isEmptyOps(translatedInfo.buttonText)) {
			toast.warn('모든 변수를 입력해주세요.');
			return false;
		}

		const data = {
			bannerId: parseInt(bannerId),
			locale: DEFAULT_LOCALE,
			title: translatedInfo.title,
			description: translatedInfo.description,
			buttonText: translatedInfo.buttonText,
		};

		try {
			if (isTranslationExists) {
				await authClient.put(`/banner-translations/${bannerId}/ja`, data);
				toast.success('번역 데이터가 성공적으로 업데이트되었습니다.');
			} else {
				await authClient.post(`/banner-translations`, data);
				toast.success('번역 데이터가 성공적으로 생성되었습니다.');
				setIsTranslationExists(true);
			}
			return true;
		} catch (error) {
			console.error(error);
			toast.error('변경사항 저장에 실패했습니다.');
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
						{/* 원본 배너 정보 */}
						<div className="p-2 lg:border-r">
							<div>
								<div className="text-xl font-bold">원본 배너</div>
								<Card>
									<div className="p-2">
										<ShortFieldViewer
											field="title"
											value={bannerInfo?.title}
											withPapago={true}
										/>
										<ShortFieldViewer
											field="description"
											value={bannerInfo?.description}
											withPapago={true}
										/>
										<ShortFieldViewer
											field="buttonText"
											value={bannerInfo?.buttonText}
											withPapago={true}
										/>
										{/* 배너 이미지 미리보기 */}
										{bannerInfo?.imageUrl && (
											<div className="mt-4">
												<p className="text-sm font-medium text-gray-600">배너 이미지</p>
												<img
													src={bannerInfo.imageUrl}
													alt="Banner"
													className="w-full rounded-md shadow-sm mt-2"
												/>
											</div>
										)}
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
											field="title"
											value={translatedInfo.title}
											placeholder={bannerInfo?.title}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
										<ShortWriteForm
											field="description"
											value={translatedInfo.description}
											placeholder={bannerInfo?.description}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
										<ShortWriteForm
											field="buttonText"
											value={translatedInfo.buttonText}
											placeholder={bannerInfo?.buttonText}
											onDataChanged={onFormDataChanged}
											showFieldLabel={true}
											showCopyButton={true}
										/>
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

export default BannerTranslationPage;
