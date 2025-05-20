import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { influencerListColumns } from "./config";

const InfluencerList = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const navigate = useNavigate();
	const fetchData = async () => {
		try {
			const ret = await authClient.get(`/influencers`);
			return {
				items: ret.data.data.items,
				page: 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onDelete = async (data) => {
		const ok = window.confirm("Are you sure to delete this influencer?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/influencers/${data.influencerId}`);
			toast.success("influencer deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete influencer");
		}
		return true;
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
						navigate(`${URI.INFLUENCER_EDITOR}/${row.influencerId}`);
					}}>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...influencerListColumns,
	];

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서목록</PageTitle>

				{/* <GeneralTaskList columnInfos={columnInfosWithTask} randomKeyExternal={refreshKey}></GeneralTaskList> */}
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default InfluencerList;
