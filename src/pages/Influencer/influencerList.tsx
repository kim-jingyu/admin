import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { influencerListColumns } from "./config";
import {Search} from "lucide-react";
import Modal from "components/Modal";

interface InfluencerSearchRequest {
	[key: string]: string | string[] | undefined;
	influencerId: string,
	referralCode: string,
	name: string,
}

const InfluencerList = () => {
	const [inputFilters, setInputFilters] = useState<InfluencerSearchRequest>({
		influencerId: "",
		referralCode: "",
		name: "",
	})
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [searchFilters, setSearchFilters] = useState<InfluencerSearchRequest>();
	const [deleteInfluencerPrompt, setDeleteInfluencerPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const navigate = useNavigate();

	const debouncedSetSearchFilters = useMemo(
		() => 
			_.debounce((filters: InfluencerSearchRequest) => {
				setSearchFilters(filters);
			}, 500),
		[]
	);

	useEffect(() => {
		debouncedSetSearchFilters(inputFilters);
	}, [inputFilters, debouncedSetSearchFilters]);

	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [searchFilters]);

	const fetchData = async (page: number, limit: number, filters?: InfluencerSearchRequest) => {
		try {
			const params = {
				page,
				limit,
				influencerId: filters?.influencerId,
				referralCode: filters?.referralCode,
				name: filters?.name,
			};
			const ret = await authClient.get(`/influencers`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onDelete = async (data) => {
		setDeleteInfluencerPrompt(true);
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
			await authClient.delete(`/influencers/${deleteTarget.influencerId}`);
			toast.success("인플루언서가 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("인플루언서 삭제에 실패했습니다");
		} finally {
			setDeleteInfluencerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	}

	const columnInfosWithTask = [
		{
			field: "task",
			label: "작업",
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.INFLUENCER_EDITOR}/${row.influencerId}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...influencerListColumns,
	];

	const sentence = `추천 코드는 중복되지 않게 작성해주세요.`;

	const handleCancel = () => {
		setDeleteInfluencerPrompt(false);
		setInputValue('');
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서목록</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{sentence}</p>
				<div className="mb-6">
					<div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm gap-3">
						<Search className="w-4 h-4 text-gray-400" />
						<input
							type="text"
							placeholder="인플루언서 ID"
							value={inputFilters?.influencerId}
							onChange={(e) => setInputFilters({ ...inputFilters, influencerId: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="추천코드"
							value={inputFilters?.referralCode}
							onChange={(e) => setInputFilters({ ...inputFilters, referralCode: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="이름"
							value={inputFilters?.name}
							onChange={(e) => setInputFilters({ ...inputFilters, name: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
					</div>
				</div>
				{/* <GeneralTaskList columnInfos={columnInfosWithTask} randomKeyExternal={refreshKey}></GeneralTaskList> */}

				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					additionalParams={searchFilters}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={100}
				/>
			</div>

			{deleteInfluencerPrompt && (
				<Modal title="삭제 확인" onClose={() => setDeleteInfluencerPrompt(false)}>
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

export default InfluencerList;
