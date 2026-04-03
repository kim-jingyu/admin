import React, { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import Button from 'components/Form/Button';
import Modal from 'components/Modal';
import { toast } from 'react-toastify';
import { formatYen } from 'components/Table/Simple/presets';
import papagoIcon from 'assets/logo/papago.png';
import { getImageUrl } from 'components/utils/image.util';

const PreSaleProductTranslationPage = () => {
	const { preSaleProductId } = useParams<{ preSaleProductId: string }>();
	const navigate = useNavigate();
	const [data, setData] = useState<any>(null);
	const [startDate, setStartDate] = useState('');
	const [endDate, setEndDate] = useState('');
	const [scheduledShipmentDate, setScheduledShipmentDate] = useState('');
	const [rejectModalOpen, setRejectModalOpen] = useState(false);
	const [rejectReason, setRejectReason] = useState('');
	const [isSubmitting, setIsSubmitting] = useState(false);

	useEffect(() => {
		if (preSaleProductId) {
			authClient
				.get(`/pre-sale-products/${preSaleProductId}`)
				.then((res) => {
					const d = res.data?.data;
					setData(d);
					setStartDate(d?.startDate ?? '');
					setEndDate(d?.endDate ?? '');
					setScheduledShipmentDate(d?.scheduledShipmentDate ?? '');
				})
				.catch(() => toast.error('예약 상품 정보를 불러오는데 실패했습니다.'));
		}
	}, [preSaleProductId]);

	const handleApprove = async () => {
		if (!preSaleProductId) return;
		setIsSubmitting(true);
		try {
			await authClient.patch(`/pre-sale-products/${preSaleProductId}/approve`, {
				...(startDate.trim() && { startDate: startDate.trim() }),
				...(endDate.trim() && { endDate: endDate.trim() }),
				...(scheduledShipmentDate.trim() && { scheduledShipmentDate: scheduledShipmentDate.trim() }),
			});
			toast.success('검수 승인이 완료되었습니다.');
			navigate('/product/pre-sale-product/approval');
		} catch {
			toast.error('승인 처리 중 오류가 발생했습니다.');
		} finally {
			setIsSubmitting(false);
		}
	};

	const handleReject = async () => {
		if (!preSaleProductId || !rejectReason.trim()) {
			toast.warning('반려 사유를 입력해주세요.');
			return;
		}
		setIsSubmitting(true);
		try {
			await authClient.patch(`/pre-sale-products/${preSaleProductId}/reject`, {
				rejectReason: rejectReason.trim(),
			});
			toast.success('검수 반려가 완료되었습니다.');
			setRejectModalOpen(false);
			setRejectReason('');
			navigate('/product/pre-sale-product/approval');
		} catch {
			toast.error('반려 처리 중 오류가 발생했습니다.');
		} finally {
			setIsSubmitting(false);
		}
	};

	if (!data) {
		return (
			<Card>
				<div className="p-4">로딩 중...</div>
			</Card>
		);
	}

	return (
		<div className="p-4">
			<Card>
				<div className="p-4 space-y-6">
					<div className="flex flex-wrap justify-between items-center gap-4">
						<PageTitle>예약상품 검수</PageTitle>
						<div className="flex gap-2">
							<Button
								onButtonClicked={() => navigate('/product/pre-sale-product/approval')}
								className="bg-white border border-gray-300 text-gray-700 hover:bg-gray-50"
							>
								목록으로
							</Button>
							<Button
								className="bg-red-50 text-red-600 hover:bg-red-100 border border-red-200"
								onButtonClicked={() => setRejectModalOpen(true)}
								disabled={isSubmitting}
							>
								검수 반려
							</Button>
							<Button
								className="bg-green-600 text-white hover:bg-green-700"
								onButtonClicked={handleApprove}
								disabled={isSubmitting}
							>
								{isSubmitting ? '처리 중...' : '검수 승인'}
							</Button>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6 border border-gray-200 rounded-lg p-4 bg-gray-50/50">
						<div>
							<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">예약상품 ID</label>
							<div className="text-gray-900 font-mono">{data.preSaleProductId}</div>
						</div>
						<div>
							<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">상품명</label>
							<div className="text-gray-900">{data.product?.name ?? '-'}</div>
						</div>
						<div>
							<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">판매자</label>
							<div className="text-gray-900">{data.product?.seller?.name ?? '-'}</div>
						</div>
						<div className="col-span-full grid grid-cols-1 md:grid-cols-2 gap-4">
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">예약 시작일 </label>
								<input
									type="datetime-local"
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
									value={startDate ? startDate.slice(0, 16) : ''}
									onChange={(e) => setStartDate(e.target.value)}
								/>
							</div>
							<div>
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">예약 종료일 </label>
								<input
									type="datetime-local"
									className="w-full px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-sm"
									value={endDate ? endDate.slice(0, 16) : ''}
									onChange={(e) => setEndDate(e.target.value)}
								/>
							</div>
						</div>
						<div>
							<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">할인가</label>
							<div className="text-gray-900">{formatYen(data.discountPrice)}</div>
						</div>
						{data.bannerImageUrl && (
							<div className="col-span-full">
								<label className="block text-xs font-semibold text-gray-500 uppercase mb-1">배너 이미지</label>
								<img
									src={getImageUrl(data.bannerImageUrl)}
									alt="예약상품 배너"
									className="max-w-full h-auto max-h-48 object-contain rounded-lg border border-gray-200"
								/>
							</div>
						)}
					</div>

					<div>
						<div className="flex justify-between items-center mb-2 gap-2">
							<label
								htmlFor="scheduledShipmentDate"
								className="text-sm font-semibold text-gray-700"
							>
								배송 예정일 문구 (검수 시 수정 가능)
							</label>
							<button
								type="button"
								className="inline-flex shrink-0 items-center justify-center rounded-md bg-white p-1 text-gray-900 shadow-sm ring-1 ring-inset ring-gray-300 hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
								onClick={() => {
									const text = scheduledShipmentDate.trim();
									const url = text
										? `https://papago.naver.com/?sk=ko&tk=ja&hn=0&st=${encodeURIComponent(text)}`
										: 'https://papago.naver.com/?sk=ko&tk=ja';
									window.open(
										url,
										'newWindow',
										'width=600, height=800, toolbar=no, menubar=no, scrollbars=no, resizable=no, location=no, directories=no, status=no',
									);
								}}
							>
								<img
									src={papagoIcon}
									alt="파파고 번역"
									className="h-5 w-5"
								/>
							</button>
						</div>
						<textarea
							id="scheduledShipmentDate"
							className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-md focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
							value={scheduledShipmentDate}
							onChange={(e) => setScheduledShipmentDate(e.target.value)}
							placeholder="예: 2024년 3월 중순 발송 예정"
						/>
					</div>
				</div>
			</Card>

			{rejectModalOpen && (
				<Modal
					title="검수 반려 이유 입력"
					onClose={() => setRejectModalOpen(false)}
				>
					<div className="flex flex-col gap-4 mt-2">
						<label className="text-sm font-medium text-gray-700">반려 사유를 상세히 적어주세요</label>
						<textarea
							className="w-full h-32 p-3 border border-gray-300 rounded-lg resize-none focus:outline-none focus:ring-2 focus:ring-red-500"
							placeholder="반려 사유를 입력해주세요."
							value={rejectReason}
							onChange={(e) => setRejectReason(e.target.value)}
						/>
						<div className="flex justify-end gap-2">
							<Button
								onButtonClicked={() => setRejectModalOpen(false)}
								className="bg-gray-100 text-gray-700 hover:bg-gray-200"
							>
								취소
							</Button>
							<Button
								onButtonClicked={handleReject}
								disabled={isSubmitting || !rejectReason.trim()}
								className="px-4 py-2 bg-red-600 text-white rounded-md hover:bg-red-700"
							>
								{isSubmitting ? '처리 중...' : '검수 반려'}
							</Button>
						</div>
					</div>
				</Modal>
			)}
		</div>
	);
};

export default PreSaleProductTranslationPage;
