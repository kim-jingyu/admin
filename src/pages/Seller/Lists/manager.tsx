import { AdminClient, adminClient } from "apis/admin";
import Card from "components/Card";
import ToggleSearchInput from "components/Form/Input/ToggleSearch";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { ADMIN_SERVER_DOMAIN } from "config";
import _ from "lodash";
import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { managerListColumns } from "./config";
import { applySellerSelectable } from "utils/helper";

const ManagerList = () => {
	const [sellerInfos, setSellerInfos] = useState([]);
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [filterParams, setFilterParams] = useState(null);
	const [searchText, setSearchText] = useState(null);
	const navigate = useNavigate();

	useEffect(() => {
		console.log("[PointHistory] useEffect", searchText);
		setFilterParams({
			...(searchText && { search_text: searchText }),
		});
		// setRefreshKey(randomString());
	}, [searchText]);

	useEffect(() => {
		AdminClient.getSellerInfos().then((infos) => {
			setSellerInfos(infos);
		});
	}, []);

	const fetchData = async (page: number, limit: number) => {
		try {
			const params = {
				page,
				limit,
				...filterParams,
			};
			const ret = await adminClient.get(`/managers`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page,
				limit: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const onCreate = async (data) => {
		console.log("[onCreate] callback", data);
		try {
			const ret = await adminClient.post(`/managers`, data);
			console.log("[onCreate] ret", ret);
			toast.success("매니저 등록에 성공하였습니다.");
			// setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save manager");
		}
		return true;
	};

	const onEdit = async (data) => {
		console.log("[onEdit] callback", data);
		try {
			if (_.isNil(data.managerId)) {
				throw new Error("managerId is required");
			}
			const ret = await adminClient.put(`/managers/${data.managerId}`, _.omit(data, ["managerId"]));
			console.log("[onEdit] ret", ret);
			toast.success("manager updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update manager");
		}
		return true;
	};

	const onDelete = async (data) => {
		console.log("[onDelete] callback", data);
		const ok = window.confirm("Are you sure to delete this manager?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`${ADMIN_SERVER_DOMAIN}/managers/${data.managerId}`);
			console.log("[onDelete] ret", ret);
			toast.success("manager deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete manager");
		}
		return true;
	};

	const columnInfoWithSelectable = applySellerSelectable(managerListColumns, sellerInfos);

	return (
		<Card>
			<div className="p-3">
				<PageTitle>매니저목록</PageTitle>

				<div className="flex mb-2">
					<ToggleSearchInput
						upperLabel="검색"
						upButtonLabel="적용"
						downButtonLabel="해제"
						onToggle={(isUp, text) => {
							setSearchText(isUp ? null : text);
						}}
						placeholder="이름, 전화번호 검색"
					/>
				</div>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columnInfoWithSelectable}
					isCrudable={true}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default ManagerList;
