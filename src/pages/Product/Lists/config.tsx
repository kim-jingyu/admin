import {
	PreSaleProductApprovalStatus,
	PreSaleProductApprovalStatusToKoEnum,
	PreSaleProductStatusToKoEnum,
	ProductStatusToKoEnum,
} from 'common/enums';
import { InputFormat } from 'components/Form/Input';
import { Column } from 'components/Table/Simple';
import { formatDateTime, formatYen } from 'components/Table/Simple/presets';
import { ellipsisString } from 'utils/strUtil';
import { STORE_DOMAIN } from '../../../common/config';
import { Link } from 'react-router-dom';
import React from 'react';

export const columns: Column[] = [
	{
		field: 'productId',
		label: '상품ID',
		visible: true,
		render: (value, field, row) => {
			return `${row.id}  (${row.productId}) `;
		},
	},
	{
		field: 'seller',
		label: '판매자',
		visible: true,
		render: (value, field, row) => {
			return row.seller?.name;
		},
	},
	{
		field: 'category',
		label: '카테고리',
		visible: true,
		render: (value, field, row) => {
			return row.category?.name;
		},
	},
	{
		field: 'name',
		label: '상품명',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.name, 14);
		},
	},
	{
		field: 'description',
		label: '설명',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => {
			return ellipsisString(row.description, 10);
		},
	},
	{
		field: 'price',
		label: '상품가',
		visible: true,
		creatable: true,
		editable: true,
		format: InputFormat.NUMBER,
		render: formatYen,
		align: 'right',
	},
	{
		field: 'discountAmount',
		label: '할인금액',
		visible: true,
		creatable: true,
		editable: true,
		format: InputFormat.NUMBER,
		render: formatYen,
		align: 'right',
	},
	{
		field: 'mainImage',
		label: '대표이미지',
		visible: false,
	},
	{
		field: 'detail',
		label: '상세정보',
		visible: false,
	},
	{
		field: 'status',
		label: '상태',
		visible: true,
		render: (value, field, row) => {
			return ProductStatusToKoEnum[value];
		},
	},
	{
		field: 'quantity',
		label: '재고수량',
		visible: true,
		creatable: true,
		editable: true,
		align: 'right',
	},
	{
		field: 'createdAt',
		label: '생성일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'updatedAt',
		label: '수정일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'images',
		label: '이미지',
		visible: false,
	},
	{
		field: 'id',
		label: '고유id',
		visible: false,
	},
	{
		field: 'version',
		label: '버전',
		visible: false,
	},
	{
		field: 'contents',
		label: '상세페이지',
		visible: false,
	},
	{
		field: 'isLatest',
		label: '최신여부',
		visible: false,
	},
];

export const recommendColumns: Column[] = [
	{
		field: 'recommendProductId',
		label: '추천상품ID',
		visible: true,
	},
	{
		field: 'sellerName',
		label: '판매자',
		visible: true,
	},
	{
		field: 'productId',
		label: '상품ID',
		visible: true,
	},
	{
		field: 'name',
		label: '상품명',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'categoryName',
		label: '카테고리',
		visible: true,
	},
	{
		field: 'status',
		label: '상품상태',
		visible: true,
		render: (value, field, row) => {
			return ProductStatusToKoEnum[row.status];
		},
	},
	{
		field: 'isDisplayed',
		label: '활성화여부',
		visible: true,
		render: (value, field, row) => {
			return row.isDisplayed ? '활성화' : '비활성화';
		},
	},
	{
		field: 'description',
		label: '상품설명',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'createdAt',
		label: '추천날짜',
		visible: true,
		render: formatDateTime,
	},
];

export const promotionColumns: Column[] = [
	{
		field: 'promotionalProductId',
		label: '프로모션상품ID',
		visible: true,
	},
	{
		field: 'sellerName',
		label: '판매자',
		visible: true,
	},
	{
		field: 'productId',
		label: '상품ID',
		visible: true,
	},
	{
		field: 'name',
		label: '상품명',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'categoryName',
		label: '카테고리',
		visible: true,
	},
	{
		field: 'status',
		label: '상품상태',
		visible: true,
		render: (value, field, row) => {
			return ProductStatusToKoEnum[row.status];
		},
	},
	{
		field: 'isDisplayed',
		label: '활성화여부',
		visible: true,
		render: (value, field, row) => {
			return row.isDisplayed ? '활성화' : '비활성화';
		},
	},
	{
		field: 'description',
		label: '상품설명',
		visible: true,
		creatable: true,
		editable: true,
	},
	{
		field: 'createdAt',
		label: '등록날짜',
		visible: true,
		render: formatDateTime,
	},
];

/** approvalStatus가 APPROVED일 때는 PreSaleProductStatus 표시, 그 외에는 approvalStatus 표시 */
export const getPreSaleProductDisplayStatus = (row: { status?: string; approvalStatus?: string }) => {
	if (row.approvalStatus === PreSaleProductApprovalStatus.APPROVED) {
		return PreSaleProductStatusToKoEnum[row.status as keyof typeof PreSaleProductStatusToKoEnum] ?? row.status ?? '-';
	}
	return PreSaleProductApprovalStatusToKoEnum[row.approvalStatus as keyof typeof PreSaleProductApprovalStatusToKoEnum] ?? row.approvalStatus ?? '-';
};

export const preSaleProductColumns: Column[] = [
	{
		field: 'preSaleProductId',
		label: '예약판매 상품 ID',
		visible: true,
		align: 'center',
		render: (value, field, row) => {
			const url = `${STORE_DOMAIN}/pre-order/${value}`;
			return (
				<Link
					to={url}
					target="_blank"
					className="inline-block text-rose-600 px-6 py-2 rounded transition"
				>
					{value}
				</Link>
			);
		},
	},
	{
		field: 'productBusinessId',
		label: '상품ID',
		visible: true,
		render: (value, field, row) => {
			const productBusinessId = row.product.productId;
			const url = STORE_DOMAIN + '/product/' + productBusinessId;
			return (
				<Link
					to={url}
					target="_blank"
					className="inline-block text-rose-600 px-6 py-2 rounded transition"
				>
					{productBusinessId}
				</Link>
			);
		},
		align: 'center',
	},
	{
		field: 'startDate',
		label: '시작일',
		visible: true,
		render: (value, field, row) => formatDateTime(row.startDate),
	},
	{
		field: 'endDate',
		label: '종료일',
		visible: true,
		render: (value, field, row) => formatDateTime(row.endDate),
	},
	{
		field: 'scheduledShipmentDate',
		label: '출고예정일',
		visible: true,
		render: (value, field, row) => ellipsisString((row.scheduledShipmentDate ?? '').replace(/\n/g, ' '), 16),
	},
	{
		field: 'discountPrice',
		label: '프리세일 할인가',
		visible: true,
		align: 'right',
		render: (value, field, row) => formatYen(row.discountPrice),
	},
	{
		field: 'status',
		label: '프리세일 상태',
		visible: true,
		render: (value, field, row) => getPreSaleProductDisplayStatus(row),
	},
	{
		field: 'isPurchasable',
		label: '구매여부',
		visible: true,
		render: (value, field, row) => (row.isPurchasable ? '구매가능' : '구매불가'),
	},
	{
		field: 'product.productId',
		label: '상품ID',
		visible: true,
		render: (value, field, row) => row.product?.productId,
	},
	{
		field: 'product.name',
		label: '상품명',
		visible: true,
		creatable: true,
		editable: true,
		render: (value, field, row) => ellipsisString(row.product?.name, 16),
	},
	{
		field: 'product.price',
		label: '정가',
		visible: true,
		align: 'right',
		render: (value, field, row) => formatYen(Number(row.product?.price)),
	},
	{
		field: 'product.discountAmount',
		label: '상품 할인',
		visible: true,
		align: 'right',
		render: (value, field, row) => formatYen(Number(row.product?.discountAmount)),
	},
	{
		field: 'product.isSoldOut',
		label: '품절여부',
		visible: true,
		render: (value, field, row) => (row.product?.isSoldOut ? '품절' : '판매중'),
	},
	{
		field: 'product.seller',
		label: '판매자',
		visible: true,
		render: (value, field, row) => row.product?.seller?.name,
	},
	{
		field: 'product.createdAt',
		label: '상품등록일',
		visible: true,
		render: (value, field, row) => formatDateTime(row.product?.createdAt),
	},
];
