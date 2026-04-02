import Card from 'components/Card';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useCallback, useEffect, useMemo, useState } from 'react';
import GeneralTaskList from 'containers/Task/GeneralTaskList';
import { pointColumn } from './config';
import Modal from '../../../components/Modal';
import Input from '../../../components/Form/Input';
import { AxiosError, HttpStatusCode } from 'axios';
import authClient from '../../../apis/axios/auth';
import { toast } from 'react-toastify';
import Select, { SelectItem } from '../../../components/Form/Select';
import { PointHistoryDetailType, PointHistoryType } from '../../../enum/point-history.enum';
import Tabs from '../../../components/Tabs';
import Tab from '../../../components/Tabs/Tab';
import ConfirmModal from '../../../components/Modal/Confirm/ConfirmModal';

interface FilterParams {
	page: number;
	limit: number;
}

const selectAddReasons: SelectItem[] = [
	{
		name: '라인 친구 추가 혜택',
		data: 'LINE公式アカウントの友だち追加特典として、ポイントを付与いたしました。',
		// (LINE 공식 계정 친구 추가 특전으로 포인트를 부여했습니다.)
	},
	{
		name: '구매 확정에 따른 적립',
		data: 'ご注文の購入確定に伴い、ポイントを付与いたしました。',
		// (주문 구매 확정에 따라 포인트를 부여했습니다.)
	},
	{
		name: '리뷰 작성 혜택',
		data: 'レビュー投稿の特典として、ポイントを付与いたしました。',
		// (리뷰 투고 특전으로 포인트를 부여했습니다.)
	},
	{
		name: '회원 가입 축하 혜택',
		data: '新規会員登録の特典として、ポイントを付与いたしました。',
		// (신규 회원 가입 특전으로 포인트를 부여했습니다.)
	},
	{
		name: '주문 취소에 따른 반환',
		data: 'ご注文のキャンセルに伴い、利用されたポイントを返還いたしました。',
		// (주문 취소에 따라 이용된 포인트를 반환했습니다.)
	},
];

const selectRevokeReasons: SelectItem[] = [
	{
		name: '리뷰 삭제에 따른 회수',
		data: 'レビューの削除に伴い、付与されたポイントを回収いたしました。',
		// (리뷰 삭제에 따라 부여된 포인트를 회수했습니다.)
	},
	{
		name: '주문 결제시 사용',
		data: 'ご注文のお支払いにポイントを利用いたしました。',
		// (주문 결제에 포인트를 이용했습니다.)
	},
];

const selectEtcReasons: SelectItem[] = [
	// 8. 기타 / 관리자 수동 처리 (ETC에 대응)
	{
		name: '시스템 오류 보정',
		data: 'システム上のエラー修正により、ポイント数を調整いたしました。',
	},
	{
		name: '특별 대응 (이벤트 등)',
		data: '特別対応として、ポイントを付与いたしました。',
	},
	{
		name: '직접 입력',
	},
];

const selectAddDetailTypes: SelectItem[] = [
	{ name: '라인 친구 추가시, 포인트 적립', data: PointHistoryDetailType.ADD_LINE_FRIEND },
	{ name: '구매 확정시, 포인트 적립', data: PointHistoryDetailType.ADD_PURCHASE_CONFIRM },
	{ name: '리뷰 작성시, 포인트 적립', data: PointHistoryDetailType.ADD_REVIEW_WRITE },
	{ name: '회원 가입시, 포인트 적립', data: PointHistoryDetailType.ADD_SIGNUP },
	{ name: '취소 완료시, 포인트 적립', data: PointHistoryDetailType.ADD_ORDER_CANCEL },
];

const selectRevokeDetailTypes: SelectItem[] = [
	{ name: '리뷰 삭제시, 포인트 회수', data: PointHistoryDetailType.REVOKE_REVIEW_DELETE },
	{ name: '포인트 사용시, 포인트 차감', data: PointHistoryDetailType.USE_PURCHASE_POINT },
];

const selectEtcDetailTypes: SelectItem[] = [{ name: '기타', data: PointHistoryDetailType.ETC }];

const PointHistory = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const [selectedUserId, setSelectedUserId] = useState<string>();
	const [pointToGive, setPointToGive] = useState<string>();
	const [pointToRevoke, setPointToRevoke] = useState<string>();
	const [userPoint, setUserPoint] = useState<number>();
	const [description, setDescription] = useState<string>();
	const [selectedAddReason, setSelectedAddReason] = useState<SelectItem>(null);
	const [selectedRevokeReason, setSelectedRevokeReason] = useState<SelectItem>(null);
	const [selectedEtcReason, setSelectedEtcReason] = useState<SelectItem>(null);
	const [selectedAddDetailType, setSelectedAddDetailType] = useState<SelectItem>(null);
	const [selectedRevokeDetailType, setSelectedRevokeDetailType] = useState<SelectItem>(null);
	const [selectedEtcDetailType, setSelectedEtcDetailType] = useState<SelectItem>(null);
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);
	const [pointGiveModalOpen, setPointGiveModalOpen] = useState<boolean>();
	const [giveUserPointModal, setGiveUserPointModal] = useState(false);
	const [revokeUserPointModal, setRevokeUserPointModal] = useState(false);

	const FILTERS = useMemo(() => {
		return [
			{
				label: '상태',
				field: 'type',
				items: [
					{ name: '전체', value: '' },
					{ name: '적립', value: PointHistoryType.ADD },
					{ name: '사용', value: PointHistoryType.USE },
					{ name: '대기', value: PointHistoryType.PENDING },
					{ name: '만료', value: PointHistoryType.EXPIRED },
					{ name: '철회', value: PointHistoryType.REVOKED },
				],
			},
			{
				label: '상세 사항',
				field: 'detailType',
				items: [
					{ name: '전체', value: '' },
					{ name: '라인 친구 추가시, 포인트 적립', value: PointHistoryDetailType.ADD_LINE_FRIEND },
					{ name: '구매 확정시, 포인트 적립', value: PointHistoryDetailType.ADD_PURCHASE_CONFIRM },
					{ name: '리뷰 작성시, 포인트 적립', value: PointHistoryDetailType.ADD_REVIEW_WRITE },
					{ name: '회원 가입시, 포인트 적립', value: PointHistoryDetailType.ADD_SIGNUP },
					{ name: '취소 완료시, 포인트 적립', value: PointHistoryDetailType.ADD_ORDER_CANCEL },
					{ name: '리뷰 삭제시, 포인트 회수', value: PointHistoryDetailType.REVOKE_REVIEW_DELETE },
					{ name: '포인트 사용시, 포인트 차감', value: PointHistoryDetailType.USE_PURCHASE_POINT },
					{ name: '기타', value: PointHistoryDetailType.ETC },
				],
			},
		];
	}, [additionalParams, handleFilterChange]);

	const givePoint = async () => {
		try {
			const response = await authClient.patch('users/points/give', {
				userId: selectedUserId,
				pointToGive,
				description,
				detailType: selectedAddDetailType?.data ?? selectedEtcDetailType?.data,
			});
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 적립되었습니다.');
				setSelectedAddReason(null);
				setSelectedAddDetailType(null);
				setSelectedEtcReason(null);
				setSelectedEtcDetailType(null);
				modalClose();
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`);
			}
		}
	};

	const revokePoint = async () => {
		try {
			const response = await authClient.patch('users/points/revoke', {
				userId: selectedUserId,
				pointToRevoke,
				description,
				detailType: selectedRevokeDetailType?.data ?? selectedEtcDetailType?.data,
			});
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 소멸되었습니다.');
				setSelectedRevokeReason(null);
				setSelectedRevokeDetailType(null);
				setSelectedEtcReason(null);
				setSelectedEtcDetailType(null);
				modalClose();
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`);
			}
		}
	};

	const modalOpen = async () => {
		try {
			console.log(selectedUserId);
			const response = await authClient.get('users/points', {
				params: {
					userId: selectedUserId,
				},
			});
			if (response.status === HttpStatusCode.Ok) {
				setUserPoint(Number(response.data.data));
				setPointGiveModalOpen(true);
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`);
			}
		}
	};

	const modalClose = () => {
		setPointGiveModalOpen(false);
		setGiveUserPointModal(false);
		setRevokeUserPointModal(false);
		setPointToGive('');
		setPointToRevoke('');
		setDescription('');
		setSelectedUserId('');
		setUserPoint(0);
		setRefreshKey(_.uniqueId());
	};

	const sentenceOnManagement = '※ 포인트를 변경하는 사유는 사용자에게 노출되므로 주의하여 작성바랍니다.';

	const isCustomInput = selectedEtcReason?.name === '직접 입력';

	const onGivePoint = () => setGiveUserPointModal(true);
	const onRevokePoint = () => setRevokeUserPointModal(true);

	return (
		<Card>
			<div className="p-6 bg-white rounded-lg shadow-md">
				<div className="flex justify-between items-center mb-6 pb-4 border-b">
					<PageTitle>포인트 내역 목록</PageTitle>

					<div className="flex flex-col items-end">
						<Input
							value={selectedUserId}
							onChange={(value) => setSelectedUserId(value)}
							withButton={true}
							buttonLabel={'포인트 관리'}
							onButtonClicked={modalOpen}
							placeholder="사용자 ID로 검색..."
						/>
					</div>
				</div>

				<GeneralTaskList
					columns={pointColumn}
					fetchDataUrl="/points"
					filters={FILTERS}
					excelDownloadUrl="/points/export"
					excelFileName="point-history.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={30}
					additionalParams={additionalParams}
					showSearchInput={true}
				></GeneralTaskList>
			</div>
			{pointGiveModalOpen && (
				<Modal
					title={'포인트 관리'}
					onClose={modalClose}
				>
					<div className="grid grid-cols-2 gap-3 mb-4">
						<div className="p-3 bg-gray-50 rounded-md border border-gray-100">
							<p className="text-xs text-gray-500">대상 회원</p>
							<p className="font-medium text-gray-900 truncate">{selectedUserId}</p>
						</div>

						<div className="p-3 bg-blue-50 rounded-md border border-blue-100 text-right">
							<p className="text-xs text-blue-500">보유 포인트</p>
							<p className="font-bold text-blue-700">{userPoint?.toLocaleString()} P</p>
						</div>
					</div>

					<Tabs tabsClassnames={'mb-5'}>
						<Tab
							path="give"
							title="포인트 적립"
						>
							<div className="mb-5">
								<Select
									selectedItem={selectedAddReason}
									items={selectAddReasons}
									upperLabel={'변경 사유'}
									onChange={(item) => {
										setSelectedAddReason(item);
										setDescription(item.data ?? '');

										const index = selectAddReasons.findIndex((reason) => reason.name === item.name);
										if (index !== -1) {
											setSelectedAddDetailType(selectAddDetailTypes[index]);
										} else {
											setSelectedAddDetailType(null);
										}
									}}
								/>
							</div>
							<div className="flex flex-col gap-2 mb-2">
								<Input
									width={'300'}
									upperLabel={'포인트 적립'}
									placeholder={'적립할 포인트'}
									value={pointToGive}
									onChange={setPointToGive}
									withButton={true}
									onButtonClicked={onGivePoint}
									buttonLabel={'포인트 적립'}
								></Input>
							</div>
						</Tab>
						<Tab
							path="revoke"
							title="포인트 회수"
						>
							<div className="mb-5">
								<Select
									selectedItem={selectedRevokeReason}
									items={selectRevokeReasons}
									upperLabel={'변경 사유'}
									onChange={(item) => {
										setSelectedRevokeReason(item);
										setDescription(item.data ?? '');

										const index = selectRevokeReasons.findIndex((reason) => reason.name === item.name);
										if (index !== -1) {
											setSelectedRevokeDetailType(selectRevokeDetailTypes[index]);
										} else {
											setSelectedRevokeDetailType(null);
										}
									}}
								/>
							</div>
							<div className="flex flex-col gap-2 mb-2">
								<Input
									width={'300'}
									upperLabel={'포인트 소멸'}
									placeholder={'소멸할 포인트'}
									value={pointToRevoke}
									onChange={setPointToRevoke}
									withButton={true}
									onButtonClicked={onRevokePoint}
									buttonLabel={'포인트 소멸'}
								></Input>
							</div>
						</Tab>
						<Tab
							path="etc"
							title="기타"
						>
							<div className="mb-5">
								<Select
									selectedItem={selectedEtcReason}
									items={selectEtcReasons}
									upperLabel={'변경 사유'}
									onChange={(item) => {
										setSelectedEtcReason(item);
										if (item.name === '직접 입력') {
											setDescription('');
										} else {
											setDescription(item.data ?? '');
										}

										setSelectedEtcDetailType(selectEtcDetailTypes[0]);
									}}
								/>
								{isCustomInput && (
									<div className="mt-2">
										<Input
											placeholder="사유를 직접 입력해주세요 (일본어)"
											value={description}
											onChange={setDescription}
										/>
									</div>
								)}
								<p style={{ color: 'red', fontSize: '13px' }}>{sentenceOnManagement}</p>
							</div>
							<div className="flex flex-col gap-2 mb-2">
								<Input
									width={'300'}
									upperLabel={'포인트 적립'}
									placeholder={'적립할 포인트'}
									value={pointToGive}
									onChange={setPointToGive}
									withButton={true}
									onButtonClicked={onGivePoint}
									buttonLabel={'포인트 적립'}
								></Input>
								<Input
									width={'300'}
									upperLabel={'포인트 소멸'}
									placeholder={'소멸할 포인트'}
									value={pointToRevoke}
									onChange={setPointToRevoke}
									withButton={true}
									onButtonClicked={onRevokePoint}
									buttonLabel={'포인트 소멸'}
								></Input>
							</div>
						</Tab>
					</Tabs>
				</Modal>
			)}

			{giveUserPointModal && (
				<ConfirmModal
					phrase={'포인트 적립'}
					onClose={modalClose}
					onConfirm={givePoint}
				/>
			)}
			{revokeUserPointModal && (
				<ConfirmModal
					phrase={'포인트 회수'}
					onClose={modalClose}
					onConfirm={revokePoint}
				/>
			)}
		</Card>
	);
};

export default PointHistory;
