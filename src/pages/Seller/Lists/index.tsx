import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useCallback, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { sellerListColumns } from "./config";
import Modal from "components/Modal";

interface FilterParams {
	status?: string;
	page: number;
	limit: number;
}

const SellerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const [status, setStatus] = useState("");
	const [deleteSellerPrompt, setDeleteSellerPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);

	const statusOptions = [
		{ name: "모두", value: "" },
		{ name: "승인대기", value: "PENDING" },
		{ name: "승인거절", value: "REJECTED" },
		{ name: "활성화된 스토어", value: "ACTIVE" },
		{ name: "숨김 스토어", value: "BLIND" },
	];

	const fetchData = useCallback(
		async (page: number, limit: number) => {
			try {
				const params: FilterParams = {
					page,
					limit,
				};
				if (status) params.status = status;
				const ret = await authClient.get(`/sellers`, { params });
				return {
					items: ret.data.data.items,
					page: ret.data.data.page,
					total: ret.data.data.total,
				};
			} catch (e) {
				console.error("[fetchData] error", e);
				return voidPagingTableData;
			}
		},
		[status],
	);

	const onDelete = async (data) => {
		setDeleteSellerPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteSeller = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/sellers/${deleteTarget.sellerId}`);
			toast.success("판매자가 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("판매자 삭제에 실패했습니다");
		} finally {
			setDeleteSellerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`/seller/${row.sellerId}/profile/editor`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: "translationTask",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.SELLER_TRANSLATION_EDITOR}/${row.sellerId}`);
					}}
				>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		{
			field: "select",
			label: "상세",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`/seller/${row.sellerId}/profile`);
					}}
				>
					<div className="text-xs">상세보기</div>
				</IconButton>
			),
		},
		...sellerListColumns,
	];

	const handleCancel = () => {
		setDeleteSellerPrompt(false);
		setInputValue('');
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>판매자목록</PageTitle>
				<select
					className="border border-gray-300 rounded px-3 py-2 pr-8 text-sm focus:ring-rose-500 focus:border-rose-500 w-auto"
					value={status}
					onChange={(e) => {
						setStatus(e.target.value);
						setRefreshKey(_.uniqueId());
					}}
				>
					{statusOptions.map((opt) => (
						<option key={opt.value ?? "all"} value={opt.value}>
							{opt.name}
						</option>
					))}
				</select>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					createUrl={URI.SELLER_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={30}
				/>
			</div>

			{deleteSellerPrompt && (
				<Modal title="삭제 확인" onClose={() => setDeleteSellerPrompt(false)}>
					<div className="p-4 space-y-4">
						<p className="mb-4">
							삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.
						</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
						<button onClick={handleCancel} className="px-4 py-2 border rounded">
							취소
						</button>
						<button
							onClick={deleteSeller}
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

export default SellerList;
