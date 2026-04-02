import authClient from 'apis/axios/auth';
import Modal from 'components/Modal';
import React, { useEffect, useState } from 'react';
import { toast } from 'react-toastify';
import { fileSizeCheck, uploadOptimizedImages } from '../../components/utils/fileUpload';
import { NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH } from '../../constants/constant';
import { getImageUrl } from '../../utils/image.util';

export type BannerCreateFormState = {
	title: string;
	description: string;
	buttonText: string;
	buttonLink: string;
	imageUrl: string;
	isActive: boolean;
	startDate: string;
	endDate: string;
};

const emptyForm = (): BannerCreateFormState => ({
	title: '',
	description: '',
	buttonText: '',
	buttonLink: '',
	imageUrl: '',
	isActive: true,
	startDate: '',
	endDate: '',
});

type Props = {
	open: boolean;
	onClose: () => void;
	onCreated: () => void;
};

const BannerCreateModal = ({ open, onClose, onCreated }: Props) => {
	const [form, setForm] = useState<BannerCreateFormState>(emptyForm);
	const [saving, setSaving] = useState(false);

	useEffect(() => {
		if (open) setForm(emptyForm());
	}, [open]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value, type } = e.target;
		const checked = (e.target as HTMLInputElement).checked;
		setForm((prev) => ({
			...prev,
			[name]: type === 'checkbox' ? checked : value,
		}));
	};

	const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
		const file = e.target.files?.[0];
		if (!file) return;

		if (!fileSizeCheck(file)) {
			toast.error('이미지 사이즈는 5MB 이하만 업로드 가능합니다.');
			return;
		}

		try {
			const uploadedUrl = (await uploadOptimizedImages([file], NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'banner'))[0];
			if (uploadedUrl) {
				setForm((prev) => ({ ...prev, imageUrl: uploadedUrl }));
			}
		} catch (error) {
			console.error('이미지 업로드 실패:', error);
			toast.error('이미지 업로드에 실패했습니다.');
		}
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		if (!form.title?.trim() || !form.description?.trim()) {
			toast.error('제목과 설명은 필수입니다.');
			return;
		}
		if (!form.startDate?.trim()) {
			toast.error('배너 노출 시작일은 필수입니다.');
			return;
		}
		if (Number.isNaN(new Date(form.startDate).getTime())) {
			toast.error('배너 노출 시작일 형식이 올바르지 않습니다.');
			return;
		}
		setSaving(true);
		try {
			const trimOrUndef = (v: string) => (v.trim() !== '' ? v.trim() : undefined);
			await authClient.post(`/banners`, {
				title: form.title.trim(),
				description: form.description.trim(),
				imageUrl: trimOrUndef(form.imageUrl),
				buttonText: trimOrUndef(form.buttonText),
				buttonLink: trimOrUndef(form.buttonLink),
				isActive: form.isActive,
				startDate: new Date(form.startDate).toISOString(),
				endDate: form.endDate ? new Date(form.endDate).toISOString() : null,
			});
			toast.success('배너가 성공적으로 저장되었습니다');
			onCreated();
			onClose();
		} catch (err) {
			console.error('[BannerCreateModal] create error', err);
			toast.error('배너 저장에 실패했습니다');
		} finally {
			setSaving(false);
		}
	};

	return (
		<Modal
			title="배너 등록"
			isOpen={open}
			onClose={onClose}
			width="max-w-3xl"
		>
			<form
				className="space-y-4 p-4"
				onSubmit={handleSubmit}
			>
				<div>
					<label className="block text-sm font-semibold text-gray-700">제목</label>
					<input
						type="text"
						name="title"
						value={form.title}
						onChange={handleChange}
						className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						required
					/>
				</div>
				<div>
					<label className="block text-sm font-semibold text-gray-700">설명</label>
					<textarea
						name="description"
						value={form.description}
						onChange={handleChange}
						className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
						rows={3}
						required
					/>
				</div>
				<div>
					<label className="block text-sm font-semibold text-gray-700">버튼 텍스트</label>
					<input
						type="text"
						name="buttonText"
						value={form.buttonText}
						onChange={handleChange}
						className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
					/>
				</div>
				<div>
					<label className="block text-sm font-semibold text-gray-700">버튼 링크</label>
					<input
						type="text"
						name="buttonLink"
						value={form.buttonLink}
						onChange={handleChange}
						className="mt-1 w-full rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
					/>
				</div>
				<div>
					<div style={{ display: 'flex', alignItems: 'center', gap: '7px' }}>
						<label className="block text-sm font-semibold text-gray-700">배너 이미지</label>
						<span className="text-xs text-pink-500 font-bold">이미지 사이즈 : 1200*628</span>
					</div>
					{form.imageUrl && (
						<img
							src={getImageUrl(form.imageUrl)}
							alt="배너 이미지"
							className="h-32 w-32 rounded object-cover mt-2"
						/>
					)}
					<input
						type="file"
						accept="image/*"
						onChange={handleImageUpload}
						className="w-full border-gray-300 rounded-lg shadow-sm mt-2"
					/>
				</div>
				<div className="grid grid-cols-1 gap-4 md:grid-cols-2">
					<div className="flex flex-col gap-2">
						<label
							htmlFor="banner-create-startDate"
							className="text-sm font-semibold text-gray-700"
						>
							배너 노출 시작일 <span className="font-normal text-gray-500">*</span>
						</label>
						<div className="flex items-center gap-2">
							<input
								type="datetime-local"
								id="banner-create-startDate"
								name="startDate"
								step={1}
								value={form.startDate}
								onChange={handleChange}
								required
								className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>
					</div>
					<div className="flex flex-col gap-2">
						<label
							htmlFor="banner-create-endDate"
							className="text-sm font-semibold text-gray-700"
						>
							배너 노출 종료일 <span className="font-normal text-gray-500">(비우면 제한 없음)</span>
						</label>
						<div className="flex items-center gap-2">
							<input
								type="datetime-local"
								id="banner-create-endDate"
								name="endDate"
								step={1}
								value={form.endDate}
								onChange={handleChange}
								className="flex-1 rounded border border-gray-300 px-3 py-2 text-sm focus:border-blue-500 focus:outline-none"
							/>
						</div>
					</div>
				</div>
				<div className="flex items-center gap-2">
					<input
						type="checkbox"
						name="isActive"
						checked={form.isActive}
						onChange={handleChange}
						className="h-5 w-5 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
					/>
					<label className="text-sm font-semibold text-gray-800">활성화</label>
				</div>
				<div className="flex justify-end gap-2 border-t border-gray-100 pt-4">
					<button
						type="button"
						className="rounded border border-gray-300 px-4 py-2 text-sm hover:bg-gray-50"
						onClick={onClose}
						disabled={saving}
					>
						취소
					</button>
					<button
						type="submit"
						className="rounded bg-[#FB7185] px-4 py-2 text-sm text-white disabled:opacity-60"
						disabled={saving}
					>
						{saving ? '저장 중...' : '저장'}
					</button>
				</div>
			</form>
		</Modal>
	);
};

export default BannerCreateModal;
