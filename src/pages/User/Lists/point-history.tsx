import Card from "components/Card";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, {useCallback, useEffect, useMemo, useState} from "react";
import GeneralTaskList from "containers/Task/GeneralTaskList";
import {pointColumn} from "./config";
import {Column} from "../../../components/Table/Simple";
import Modal from "../../../components/Modal";
import Input from "../../../components/Form/Input";
import {AxiosError, HttpStatusCode} from "axios";
import authClient from "../../../apis/auth";
import {toast} from "react-toastify";

interface FilterParams {
	page: number;
	limit: number;
}

const PointHistory = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [additionalParams, setAdditionalParams] = useState<Record<string, any>>({});
	const [selectedUserId, setSelectedUserId] = useState<string>();
	const [pointToGive, setPointToGive] = useState<string>();
	const [pointToRevoke, setPointToRevoke] = useState<string>();
	const [userPoint, setUserPoint] = useState<number>();
	const handleFilterChange = useCallback((params: Record<string, any>) => {
		setAdditionalParams((prev) => ({ ...prev, ...params }));
		setRefreshKey(Date.now().toString());
	}, []);

	const FILTERS = useMemo(() => {
		return [];
	}, [additionalParams, handleFilterChange]);

	useEffect(() => {
		if (selectedUserId !== "") {
			getUserPoint();
		}
	}, [selectedUserId]);

	const columnsWithCheckbox = useMemo(
		() => [
			{
				field: "checkbox",
				label: "",
				visible: true,
				width: " 40",
				render: (value: any, field: string, row: any) => (
					<input
						type="checkbox"
						checked={selectedUserId === row.user.userId}
						onChange={(e) => {
							setSelectedUserId((prev) =>
								e.target.checked ? row.user.userId : "",
							);
						}}
					/>
				),
			},
			...pointColumn,
		] as Column[],
		[selectedUserId],
	);

	const givePoint = async () => {
		try {
			const response = await authClient.patch('users/points/give', { userId: selectedUserId, pointToGive });
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 적립되었습니다.')
				setRefreshKey(Date.now().toString());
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
			const response = await authClient.patch('users/points/revoke', { userId: selectedUserId, pointToRevoke: pointToRevoke });
			if (response.status === HttpStatusCode.Ok) {
				toast.info('포인트가 소멸되었습니다.')
				setRefreshKey(Date.now().toString());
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
		setSelectedUserId("");
		setPointToGive("");
		setPointToRevoke("")
	}

	return (
		<Card>
			<div className="p-3">
				<PageTitle>포인트 내역 목록</PageTitle>
				<p style={{ color: "gray", fontSize: "13px" }}>사용자 ID, 고객명, 이메일 검색 가능</p>

				<GeneralTaskList
					columns={columnsWithCheckbox}
					fetchDataUrl="/points"
					filters={FILTERS}
					excelDownloadUrl="/points/export"
					excelFileName="point-history.xlsx"
					randomKeyExternal={refreshKey}
					windowSize={20}
					additionalParams={additionalParams}
					showSearchInput={true}
				></GeneralTaskList>
			</div>
			{selectedUserId && (
				<Modal title={'포인트 관리'} onClose={modalClose}>
					<div className="mb-3">현재 포인트: {userPoint}</div>
					<div className="flex gap-2 mb-2">
						<Input placeholder={'적립할 포인트'} value={pointToGive} onChange={setPointToGive} withButton={true} onButtonClicked={givePoint} buttonLabel={'포인트 적립'}></Input>
						<Input placeholder={'소멸할 포인트'} value={pointToRevoke} onChange={setPointToRevoke} withButton={true} onButtonClicked={revokePoint} buttonLabel={'포인트 소멸'}></Input>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default PointHistory;
