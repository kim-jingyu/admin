import authClient from 'apis/axios/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { toast } from 'react-toastify';

const MeasurementValueEditorPage = () => {
	const { id } = useParams();
	const navigate = useNavigate();
	const isEditMode = !!id;

	const [measurementValue, setMeasurementValue] = useState({
		value: '',
		fieldId: 0,
		translations: [{ locale: 'ja', value: '' }],
	});

	const [measurementFields, setMeasurementFields] = useState([]);

	useEffect(() => {
		if (isEditMode) {
			authClient
				.get(`/measurements/values/${id}`)
				.then((res) => {
					const data = res.data.data;
					setMeasurementValue({
						value: data.value,
						fieldId: data.field?.id || 0,
						translations: data.translations?.map((t: any) => ({ locale: t.locale, value: t.value })) || [{ locale: 'ja', value: '' }],
					});
				})
				.catch((err) => {
					console.error(err);
					toast.error('측정 값 데이터를 불러오는 데 실패했습니다.');
				});
		}

		authClient
			.get('/measurements/fields')
			.then((res) => {
				const items = res.data.items || res.data.data.items || [];
				setMeasurementFields(items);
			})
			.catch((err) => {
				console.error(err);
				toast.error('측정 필드 목록을 불러오는 데 실패했습니다.');
			});
	}, [id, isEditMode]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setMeasurementValue({
			...measurementValue,
			[name]: name === 'fieldId' ? parseInt(value) : value,
		});
	};

	const handleTranslationChange = (index: number, field: string, value: string) => {
		const updatedTranslations = [...measurementValue.translations];
		updatedTranslations[index] = { ...updatedTranslations[index], [field]: value, locale: 'ja' };
		setMeasurementValue({ ...measurementValue, translations: updatedTranslations });
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (measurementValue.fieldId === 0) {
			toast.error('측정 필드를 선택해주세요.');
			return;
		}
		if (!measurementValue.value) {
			toast.error('값을 입력해주세요.');
			return;
		}

		const payload = {
			...measurementValue,
			fieldId: measurementValue.fieldId,
			translations: measurementValue.translations.filter((t) => t.value),
		};

		try {
			if (isEditMode) {
				await authClient.put(`/measurements/values/${id}`, payload);
				toast.success('측정 값이 수정되었습니다.');
			} else {
				await authClient.post(`/measurements/values`, payload);
				toast.success('측정 값이 생성되었습니다.');
			}
			navigate(URI.MEASUREMENT_VALUE_LIST);
		} catch (err) {
			console.error(err);
			toast.error(isEditMode ? '측정 값 수정 실패' : '측정 값 생성 실패');
		}
	};

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{isEditMode ? '측정 값 수정' : '측정 값 생성'}</PageTitle>
				<form
					onSubmit={handleSubmit}
					className="mt-6 space-y-6"
				>
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">값</label>
							<input
								type="text"
								name="value"
								value={measurementValue.value}
								placeholder="측정 값(ex. 총장)"
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">일본어 번역</label>
							<input
								type="text"
								value={measurementValue.translations[0]?.value || ''}
								onChange={(e) => handleTranslationChange(0, 'value', e.target.value)}
								placeholder="일본어 값"
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">측정 필드</label>
							<select
								name="fieldId"
								value={measurementValue.fieldId}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
								required
							>
								<option value={0}>측정 필드 선택</option>
								{measurementFields.map((field: any) => (
									<option
										key={field.id}
										value={field.id}
									>
										{field.name}
									</option>
								))}
							</select>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(URI.MEASUREMENT_VALUE_LIST)}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-blue-600 border border-transparent rounded-md shadow-sm hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500"
						>
							저장
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default MeasurementValueEditorPage;
