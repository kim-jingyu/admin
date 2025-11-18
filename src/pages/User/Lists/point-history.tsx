import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, {useCallback, useEffect, useMemo, useState} from "react";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import {pointColumn} from "./config";
import Modal from "../../../components/Modal";
import Input from "../../../components/Form/Input";
import {AxiosError, HttpStatusCode} from "axios";
import authClient from "../../../apis/auth";
import {toast} from "react-toastify";
import Select, {SelectItem} from "../../../components/Form/Select";
import {PointHistoryDetailType, PointHistoryType} from "../../../enum/point-history.enum";

interface FilterParams {
	page: number;
	limit: number;
}

const selectReasons: SelectItem[] = [
	{ name: '캠페인 혜택', data: 'ご利用ありがとうございます。キャンペーンによりポイントを付与いたしました。' },
	{ name: '주문에 따른 적립', data: 'ご注文内容に基づき、ポイントを加算いたしました。' },
	{ name: '특별 대응', data: '特別対応として、ポイントを付与させていただきました。' },
	{ name: '시스템 오류 보정', data: 'システム上のエラー修正により、ポイントを加算いたしました。' },
	{ name: '규정 위반/소멸', data: 'ご利用規約に基づき、ポイントを減算いたしました。' },
	{ name: '유효기간 만료', data: 'ポイントの有効期限が切れたため、自動的に減算されました。' },
	{ name: '주문 취소에 따른 회수', data: 'キャンセルにより、付与されたポイントを取り消しました。' },
	{ name: '직접 입력' },
];

const selectDetailTypes: SelectItem[] = [
    { name: "라인 친구 추가시, 포인트 적립", data: PointHistoryDetailType.ADD_LINE_FRIEND },
    { name: "구매 확정시, 포인트 적립", data: PointHistoryDetailType.ADD_PURCHASE_CONFIRM },
    { name: "구매 확정시, 포인트 적립", data: PointHistoryDetailType.PENDING_ON_PURCHASE },
    { name: "리뷰 작성시, 포인트 적립", data: PointHistoryDetailType.ADD_REVIEW_WRITE },
    { name: "리뷰 삭제시, 포인트 회수", data: PointHistoryDetailType.REVOKED_REVIEW_DELETE },
    { name: "회원 가입시, 포인트 적립", data: PointHistoryDetailType.ADD_SIGNUP },
    { name: "포인트 사용시, 포인트 차감", data: PointHistoryDetailType.USE_PURCHASE_POINT },
]

const PointHistory = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const [selectedUserId, setSelectedUserId] = useState<string>();
	const [pointToGive, setPointToGive] = useState<string>();
	const [pointToRevoke, setPointToRevoke] = useState<string>();
	const [userPoint, setUserPoint] = useState<number>();
	const [description, setDescription] = useState<string>();
	const [selectedReason, setSelectedReason] = useState<SelectItem>();
	const [selectedDetailType, setSelectedDetailType] = useState<SelectItem>();
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);
    const [pointGiveModalOpen, setPointGiveModalOpen] = useState<boolean>();

	const FILTERS = useMemo(() => {
		return [
            {
                label: "상태",
                field: "type",
                items: [
                    { name: "전체", value: "" },
                    { name: "적립", value: PointHistoryType.ADD },
                    { name: "사용", value: PointHistoryType.USE },
                    { name: "대기", value: PointHistoryType.PENDING },
                    { name: "만료", value: PointHistoryType.EXPIRED },
                    { name: "철회", value: PointHistoryType.REVOKED },
                ],
            },
            {
                label: "상세 사항",
                field: "detailType",
                items: [
                    { name: "전체", value: "" },
                    { name: "라인 친구 추가시, 포인트 적립", value: PointHistoryDetailType.ADD_LINE_FRIEND },
                    { name: "구매 확정시, 포인트 적립", value: PointHistoryDetailType.ADD_PURCHASE_CONFIRM },
                    { name: "구매시, 포인트 적립 대기", value: PointHistoryDetailType.PENDING_ON_PURCHASE },
                    { name: "리뷰 작성시, 포인트 적립", value: PointHistoryDetailType.ADD_REVIEW_WRITE },
                    { name: "리뷰 삭제시, 포인트 회수", value: PointHistoryDetailType.REVOKED_REVIEW_DELETE },
                    { name: "회원 가입시, 포인트 적립", value: PointHistoryDetailType.ADD_SIGNUP },
                    { name: "포인트 사용시, 포인트 차감", value: PointHistoryDetailType.USE_PURCHASE_POINT },
                ],
            }
        ]
	}, [additionalParams, handleFilterChange]);

	useEffect(() => {
		if (pointGiveModalOpen) {
			void getUserPoint();
		}
	}, [pointGiveModalOpen]);

	const givePoint = async () => {
		try {
			const response = await authClient.patch('users/points/give', { userId: selectedUserId, pointToGive, description, detailType: selectedDetailType.data });
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 적립되었습니다.')
				setRefreshKey(Date.now().toString());
				setDescription("");
				setSelectedReason(null);
                setSelectedDetailType(null);
				modalClose();
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`)
			}
		}
	}

	const revokePoint = async () => {
		try {
			const response = await authClient.patch('users/points/revoke', { userId: selectedUserId, pointToRevoke, description, detailType: selectedDetailType.data });
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 소멸되었습니다.')
				setRefreshKey(Date.now().toString());
				setDescription("");
				setSelectedReason(null);
                setSelectedDetailType(null);
				modalClose();
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`)
			}
		}
	}

	const getUserPoint = async () => {
		try {
			const response = await authClient.get('users/points', {
				params: {
					userId: selectedUserId,
				}
			});
			if (response.status === HttpStatusCode.Ok) {
				setUserPoint(Number(response.data.data));
			}
		} catch (error) {
			if (error instanceof AxiosError) {
				console.error(error.stack);
				toast.error(`${error.response?.data?.message}`)
			}
		}
	}

	const modalClose = () => {
        setPointGiveModalOpen(false);
		setPointToGive("");
		setPointToRevoke("")
	}

	const sentenceOnManagement = '※ 포인트를 변경하는 사유는 사용자에게 노출되므로 주의하여 작성바랍니다.';

	const isCustomInput = selectedReason?.name === '직접 입력';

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
                            buttonLabel={'포인트 지급'}
                            onButtonClicked={() => setPointGiveModalOpen(true)}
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
				<Modal title={'포인트 관리'} onClose={modalClose}>
					<div className="mb-3">현재 포인트: {userPoint}</div>
					<div className="mb-5">
						<Select selectedItem={selectedReason} items={selectReasons} upperLabel={'변경 사유'} onChange={(item) => {
							setSelectedReason(item);
							if (item.name === '직접 입력') {
								setDescription('');
								return;
							}
							setDescription(item.data ?? '');
						}}/>
						{isCustomInput && (
							<div className="mt-2">
								<Input placeholder="사유를 직접 입력해주세요 (일본어)" value={description} onChange={setDescription} />
							</div>
						)}
						<p style={{ color: "red", fontSize: "13px" }}>{sentenceOnManagement}</p>
					</div>
                    <div className="mb-5">
                        <Select selectedItem={selectedDetailType} items={selectDetailTypes} upperLabel={'리뷰 상세 타입'} onChange={(item) => setSelectedDetailType(item)}/>
                    </div>
					<div className="flex flex-col gap-2 mb-2">
						<Input width={'300'} upperLabel={'포인트 적립'} placeholder={'적립할 포인트'} value={pointToGive} onChange={setPointToGive} withButton={true} onButtonClicked={givePoint} buttonLabel={'포인트 적립'}></Input>
						<Input width={'300'} upperLabel={'포인트 소멸'} placeholder={'소멸할 포인트'} value={pointToRevoke} onChange={setPointToRevoke} withButton={true} onButtonClicked={revokePoint} buttonLabel={'포인트 소멸'}></Input>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default PointHistory;
