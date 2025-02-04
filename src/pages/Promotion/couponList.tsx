import { adminClient } from "apis/admin";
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

	const fetchData = async (page, limit) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await adminClient.get(`/coupons`, { params });
			console.log("[fetchData] ret", ret);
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

	const isValidData = (data) => {
		// 필수 값 검증
		if (!data.code || typeof data.code !== "string") {
			toast.error("Coupon code is required and must be a string");
			return false;
		}

		if (typeof data.discountAmount !== "number" || data.discountAmount < 0) {
			toast.error("Discount amount is required and must be a positive number");
			return false;
		}

		if (typeof data.minimumOrderAmount !== "number" || data.minimumOrderAmount < 0) {
			toast.error("Minimum order amount is required and must be a positive number");
			return false;
		}

		// 할인 금액과 할인율 둘 다 존재하면 오류
		if (data.discountAmount && data.discountPercentage) {
			toast.error("Cannot use both discount amount and discount percentage");
			return false;
		}

		// 할인율 범위 체크 (0~100)
		if (data.discountPercentage !== undefined) {
			if (typeof data.discountPercentage !== "number" || data.discountPercentage < 0 || data.discountPercentage > 100) {
				toast.error("Discount percentage must be between 0 and 100");
				return false;
			}
		}

		// 최대 할인 금액 검증 (선택 사항이지만 0 이상이어야 함)
		if (data.maximumDiscountAmount !== undefined && data.maximumDiscountAmount < 0) {
			toast.error("Maximum discount amount must be 0 or greater");
			return false;
		}

		// 날짜 검증 (startDate가 expiryDate보다 빠른지 확인)
		if (data.startDate && data.expiryDate) {
			const start = new Date(data.startDate);
			const expiry = new Date(data.expiryDate);

			if (start >= expiry) {
				toast.error("Start date must be before the expiry date");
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
			const ret = await adminClient.post(`/coupons`, formattedData);
			toast.success("coupon saved successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onCreate] error", e);
			toast.error("Failed to save coupon");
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
			const ret = await adminClient.put(`/coupons/${data.couponId}`, _.omit(formattedData, ["couponId"]));
			toast.success("coupon updated successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onEdit] error", e);
			toast.error("Failed to update coupon");
		}
		return true;
	};

	const onDelete = async (data) => {
		const ok = window.confirm("Are you sure to delete this coupon?");
		if (!ok) {
			return;
		}
		try {
			const ret = await adminClient.delete(`/coupons/${data.couponId}`);
			toast.success("coupon deleted successfully");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("Failed to delete coupon");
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
