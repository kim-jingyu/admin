import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useMemo, useState } from 'react';
import { toast } from 'react-toastify';
import { columns } from './couponConfig';
import { MinusIcon, PencilIcon, PlusIcon } from '@heroicons/react/20/solid';
import Button from 'components/Form/Button';
import Modal from 'components/Modal';
import CouponModal from './components/couponModal';

const CouponListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [selectedCoupon, setSelectedCoupon] = useState(null);
	const [isModalOpen, setIsModalOpen] = useState(false);
	const [selectedCouponData, setSelectedCouponData] = useState(null);
	const [mode, setMode] = useState<'create' | 'edit'>('create');
	const [deleteCouponPrompt, setDeleteCouponPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/coupons`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,

				total: ret.data.data.total,
			};
		} catch (e) {
			console.error('[fetchData] error', e);
			return voidPagingTableData;
		}
	};

	const handleOpenCreateModal = () => {
		setMode('create');
		setSelectedCouponData(null);
		setIsModalOpen(true);
	};

	const handleOpenEditModal = () => {
		if (!selectedCouponData) return;
		setMode('edit');
		setIsModalOpen(true);
	};
	/*
	const isValidData = (data) => {
		console.log(data.code);
		// 필수 값 검증
		if (!data.code || typeof data.code !== "string") {
			toast.error("쿠폰 코드는 필수이며 문자열이어야 합니다");
			return false;
		}

		if (typeof data.discountAmount !== "number" || data.discountAmount < 0) {
			toast.error("할인 금액은 필수이며 0 이상의 숫자여야 합니다");
			return false;
		}

		if (typeof data.minimumOrderAmount !== "number" || data.minimumOrderAmount < 0) {
			toast.error("최소 주문 금액은 필수이며 0 이상의 숫자여야 합니다");
			return false;
		}

		// 할인 금액과 할인율 둘 다 존재하면 오류
		if (data.discountAmount && data.discountPercentage) {
			toast.error("할인 금액과 할인율을 동시에 사용할 수 없습니다");
			return false;
		}

		// 할인율 범위 체크 (0~100)
		if (data.discountPercentage !== undefined) {
			if (typeof data.discountPercentage !== "number" || data.discountPercentage < 0 || data.discountPercentage > 100) {
				toast.error("할인율은 0에서 100 사이여야 합니다");
				return false;
			}
		}

		// 최대 할인 금액 검증 (선택 사항이지만 0 이상이어야 함)
		if (data.maximumDiscountAmount !== undefined && data.maximumDiscountAmount < 0) {
			toast.error("최대 할인 금액은 0 이상이어야 합니다");
			return false;
		}

		// 날짜 검증 (startDate가 expiryDate보다 빠른지 확인)
		if (data.startDate && data.expiryDate) {
			const start = new Date(data.startDate);
			const expiry = new Date(data.expiryDate);

			if (start >= expiry) {
				toast.error("시작일은 만료일보다 이전이어야 합니다");
				return false;
			}
		}
		return true;
*/

	const onCreate = async (data) => {
		try {
			const formattedData = {
				...data,
				discountAmount: data.discountAmount !== undefined ? parseFloat(data.discountAmount) : undefined,
				discountPercentage: data.discountPercentage !== undefined ? parseFloat(data.discountPercentage) : undefined,
				minimumOrderAmount: data.minimumOrderAmount !== undefined ? parseFloat(data.minimumOrderAmount) : undefined,
				maximumDiscountAmount: data.maximumDiscountAmount !== undefined ? parseFloat(data.maximumDiscountAmount) : undefined,
				maxRedemptionsPerUser: data.perUserLimit !== undefined ? Number(data.perUserLimit) : undefined,
				sellerId: data.sellerId !== undefined ? parseInt(data.sellerId, 10) : undefined,
			};
			//			if (!isValidData(formattedData)) {
			//				return;
			//			}
			const ret = await authClient.post(`/coupons`, formattedData);
			toast.success('쿠폰이 성공적으로 저장되었습니다');
			setRefreshKey(_.uniqueId());
			return true;
		} catch (e) {
			console.error('[onCreate] error', e);
			toast.error('쿠폰 저장에 실패했습니다');
			return false;
		}
	};

	const onEdit = async (data) => {
		try {
			if (_.isNil(data.couponId)) {
				throw new Error('couponId is required');
			}
			const formattedData = {
				...data,
				discountAmount: data.discountAmount !== undefined ? parseFloat(data.discountAmount) : undefined,
				discountPercentage: data.discountPercentage !== undefined ? parseFloat(data.discountPercentage) : undefined,
				minimumOrderAmount: data.minimumOrderAmount !== undefined ? parseFloat(data.minimumOrderAmount) : undefined,
				maximumDiscountAmount: data.maximumDiscountAmount !== undefined ? parseFloat(data.maximumDiscountAmount) : undefined,
				sellerId: data.sellerId !== undefined ? parseInt(data.sellerId, 10) : undefined,
				maxRedemptionsPerUser: data.perUserLimit !== undefined ? parseInt(data.perUserLimit) : undefined,
			};
			// if (!isValidData(formattedData)) {
			// 	return;
			// }
			const ret = await authClient.put(`/coupons/${data.couponId}`, _.omit(formattedData, ['couponId']));
			toast.success('쿠폰이 성공적으로 수정되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onEdit] error', e);
			toast.error('쿠폰 수정에 실패했습니다');
		}
		return true;
	};

	const onDelete = async () => {
		setDeleteCouponPrompt(true);
	};

	const deleteInfluencer = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			const ret = await authClient.delete(`/coupons/${selectedCoupon}`);
			toast.success('쿠폰이 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e.status === 409) {
				return toast.warning(e.response.data.message);
			}
			toast.error('쿠폰 삭제에 실패했습니다');
		} finally {
			setDeleteCouponPrompt(false);
			setInputValue('');
		}
	};

	const handleCancel = () => {
		setDeleteCouponPrompt(false);
		setInputValue('');
	};

	const columnsWithCheckbox = useMemo(
		() => [
			{
				field: '__radio__',
				label: '',
				visible: true,
				width: '40',
				render: (value: any, field: string, row: any) => (
					<label className="flex items-center justify-center cursor-pointer">
						<input
							type="radio"
							name="couponId"
							checked={selectedCoupon === row.couponId}
							onChange={() => {
								setSelectedCoupon(row.couponId);
								setSelectedCouponData(row);
							}}
							className="hidden" // 기본 라디오 버튼 숨기기
						/>
						<div
							className={`w-5 h-5 rounded-full border-2 flex items-center justify-center transition-all
              ${selectedCoupon === row.couponId ? 'border-blue-500 bg-blue-100' : 'border-gray-300 hover:border-blue-300'}`}
						>
							{selectedCoupon === row.couponId && <div className="w-2.5 h-2.5 bg-blue-500 rounded-full"></div>}
						</div>
					</label>
				),
			},
			...columns,
		],
		[selectedCoupon],
	);
	const handleCloseModal = () => {
		setIsModalOpen(false);
		setRefreshKey(_.uniqueId());
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>쿠폰목록</PageTitle>
				<div className="flex gap-1 mb-1 justify-end">
					{/* 추가 버튼 */}
					<Button
						size="sm"
						classNames="w-8 h-8 p-1 flex items-center justify-center rounded"
						aria-label="추가"
						type="button"
						onButtonClicked={handleOpenCreateModal}
					>
						<PlusIcon className="h-5 w-5" />
					</Button>

					{/* 수정 버튼 */}
					<Button
						size="sm"
						disabled={!selectedCoupon}
						classNames="w-8 h-8 p-1 flex items-center justify-center rounded"
						aria-label="수정"
						type="button"
						onButtonClicked={handleOpenEditModal}
					>
						<PencilIcon className="h-5 w-5" />
					</Button>

					{/* 삭제 버튼: 수정된 핸들러 사용 */}
					<Button
						onButtonClicked={onDelete} // 인자 없는 함수로 변경
						size="sm"
						disabled={!selectedCoupon}
						classNames="w-8 h-8 p-1 flex items-center justify-center rounded"
						aria-label="삭제"
						type="button"
					>
						<MinusIcon className="h-5 w-5" />
					</Button>
				</div>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnsWithCheckbox}
					windowSize={20}
				/>
				<CouponModal
					isOpen={isModalOpen}
					onClose={handleCloseModal}
					onSubmit={mode === 'create' ? onCreate : onEdit}
					initialData={mode === 'edit' ? selectedCouponData : undefined}
				/>
			</div>
			{deleteCouponPrompt && (
				<Modal
					title="삭제 확인"
					onClose={() => setDeleteCouponPrompt(false)}
				>
					<div className="p-4 space-y-4">
						<p className="mb-4">삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
							<button
								onClick={handleCancel}
								className="px-4 py-2 border rounded"
							>
								취소
							</button>
							<button
								onClick={deleteInfluencer}
								className="px-4 py-2 bg-red-500 text-white rounded"
							>
								삭제
							</button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default CouponListPage;
