import { toast } from 'react-toastify';
import { Collaboration } from 'enum/collaboration';
import { PreSaleProduct } from './interface';
import { fileSizeCheck } from '../../components/utils/fileUpload';

type ValidateImageFilesParams = {
	files: FileList;
	currentCount: number; // form.images.length
	maxImages: number; // MAX_IMAGES
	allowedTypes?: string[];
};

const toValidDate = (v: unknown): Date | null => {
	if (!v) return null;
	const d = v instanceof Date ? v : new Date(v as any);
	return Number.isNaN(d.getTime()) ? null : d;
};

export const validateInfluencerPreSaleProduct = (form: PreSaleProduct) => {
	if (!form.influencerId) {
		toast.warn('인플루언서를 선택해 주세요.');
		return false;
	}
	if (form.preSaleProductId == null) {
		toast.warn('상품을 선택해 주세요.');
		return false;
	}
	const commissionRate = form.commissionRate;
	if (commissionRate == null || Number.isNaN(commissionRate)) {
		toast.warn('수수료를 입력해 주세요.');
		return false;
	}
	if (commissionRate < 0) {
		toast.warn('수수료는 0 이상이어야 합니다.');
		return false;
	}
	if (form.collaboration === Collaboration.COLLABORATED) {
		const start = toValidDate(form.startDate);
		const end = toValidDate(form.endDate);

		if (!start) {
			toast.warn('시작일을 입력해 주세요.');
			return false;
		}
		if (!end) {
			toast.warn('종료일을 입력해 주세요.');
			return false;
		}
		if (start.getTime() >= end.getTime()) {
			toast.warn('종료일은 시작일보다 늦어야 합니다.');
			return false;
		}

		const discountPrice = form.discountPrice;
		if (discountPrice == null || Number.isNaN(discountPrice)) {
			toast.warn('할인가격을 입력해 주세요.');
			return false;
		}
		if (discountPrice < 0) {
			toast.warn('할인가격은 0 이상이어야 합니다.');
			return false;
		}
	}

	return true;
};

export const validateImageFiles = ({
	files,
	currentCount,
	maxImages,
	allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'],
}: ValidateImageFilesParams): File[] | null => {
	const fileArray = Array.from(files);

	if (fileArray.length === 0) return [];

	if (fileArray.some((f) => !allowedTypes.includes(f.type))) {
		toast.error('PNG、JPG、JPEG、GIFファイルのみアップロード可能です。');
		return null;
	}

	if (fileArray.some((f) => !fileSizeCheck(f))) {
		toast.error('画像サイズは5MB以下のみアップロード可能です。');
		return null;
	}

	if (currentCount + fileArray.length > maxImages) {
		toast.error(`画像は最大${maxImages}個まで登録できます。`);
		return null;
	}

	return fileArray;
};
