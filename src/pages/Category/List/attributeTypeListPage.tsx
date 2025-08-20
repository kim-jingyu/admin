import authClient from "apis/auth";
import { URI } from "common/path";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { columns } from "./attributeTypeConfig";
import Modal from "components/Modal";

const AttributeTypeListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [deleteAttributeTypePrompt, setDeleteAttributeTypePrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const navigate = useNavigate();

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = { page, limit: 1000 };
			const ret = await authClient.get(`/attributes/types`, { params });
			return {
				items: ret.data.data.items,
				page: page,
				total: ret.data.data.total || ret.data.data.items.length,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onDelete = async (data) => {
		setDeleteAttributeTypePrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteInfluencer = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/attributes/types/${deleteTarget.id}`);
			toast.success("속성 유형이 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("속성 유형 삭제에 실패했습니다");
		} finally {
			setDeleteAttributeTypePrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	}

	const handleCancel = () => {
		setDeleteAttributeTypePrompt(false);
		setInputValue('');
	};

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (value: any, field: string, row: any) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.ATTRIBUTE_TYPE_EDITOR}/${row.id}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...columns.map((info) => ({ ...info })),
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>속성 유형 목록 정보</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					isCrudable={true}
					onDelete={onDelete}
					createUrl={URI.ATTRIBUTE_TYPE_EDITOR}
					editUrl={URI.ATTRIBUTE_TYPE_EDITOR}
				/>
			</div>
			{deleteAttributeTypePrompt && (
				<Modal title="삭제 확인" onClose={() => setDeleteAttributeTypePrompt(false)}>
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

export default AttributeTypeListPage;
