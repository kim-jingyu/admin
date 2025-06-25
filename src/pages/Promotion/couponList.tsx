import authClient from "apis/auth";
import Card from "components/Card";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import _ from "lodash";
import React, { useState } from "react";
import { toast } from "react-toastify";
import { columns } from "./couponConfig";

const CouponListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/coupons`, { params });
			console.log("[fetchData] ret", ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

	const isValidData = (data) => {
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
	};

	const onCreate = async (data) => {
		try {
			const formattedData = {
				...data,
				discountAmount: data.discountAmount !== undefined ? parseFloat(data.discountAmount) : undefined,
				discountPercentage: data.discountPercentage !== undefined ? parseFloat(data.discountPercentage) : undefined,
				minimumOrderAmount: data.minimumOrderAmount !== undefined ? parseFloat(data.minimumOrderAmount) : undefined,
				maximumDiscountAmount: data.maximumDiscountAmount !== undefined ? parseFloat(data.maximumDiscountAmount) : undefined,
				sellerId: data.sellerId !== undefined ? parseInt(data.sellerId, 10) : undefined,
			};
			if (!isValidData(formattedData)) {
				return;
			}
			const ret = await authClient.post(`/coupons`, formattedData);
			toast.success("쿠폰이 성공적으로 저장되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("쿠폰 저장에 실패했습니다");
		}
		return true;
	};

	const onEdit = async (data) => {
		try {
			if (_.isNil(data.couponId)) {
				throw new Error("couponId is required");
			}
			const formattedData = {
				...data,
				discountAmount: data.discountAmount !== undefined ? parseFloat(data.discountAmount) : undefined,
				discountPercentage: data.discountPercentage !== undefined ? parseFloat(data.discountPercentage) : undefined,
				minimumOrderAmount: data.minimumOrderAmount !== undefined ? parseFloat(data.minimumOrderAmount) : undefined,
				maximumDiscountAmount: data.maximumDiscountAmount !== undefined ? parseFloat(data.maximumDiscountAmount) : undefined,
				sellerId: data.sellerId !== undefined ? parseInt(data.sellerId, 10) : undefined,
			};
			if (!isValidData(formattedData)) {
				return;
			}
			const ret = await authClient.put(`/coupons/${data.couponId}`, _.omit(formattedData, ["couponId"]));
			toast.success("쿠폰이 성공적으로 수정되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("쿠폰 수정에 실패했습니다");
		}
		return true;
	};

	const onDelete = async (data) => {
		const ok = window.confirm("정말로 이 쿠폰을 삭제하시겠습니까?");
		if (!ok) {
			return;
		}
		try {
			const ret = await authClient.delete(`/coupons/${data.couponId}`);
			toast.success("쿠폰이 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("쿠폰 삭제에 실패했습니다");
		}
		return true;
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>쿠폰목록</PageTitle>
				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					columns={columns}
					isCrudable={true}
					// isEditable={false}
					onCreate={onCreate}
					onEdit={onEdit}
					onDelete={onDelete}
				/>
			</div>
		</Card>
	);
};

export default CouponListPage;
