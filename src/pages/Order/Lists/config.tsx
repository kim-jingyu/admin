import { STORE_DOMAIN } from 'common/config';
import { getOrderItemStatusLabel } from 'common/labels';
import { Column } from 'components/Table/Simple';
import { formatDateTime, truncate } from 'components/Table/Simple/presets';
import React from 'react';
import { Link } from 'react-router-dom';
import { mapOrderStatus } from 'share/enum/order-status.enum';
import { mapPaymentMethod } from 'share/enum/payment-method.enum';
import { mapPaymentStatus } from 'share/enum/payment-status.enum';
import { formatCurrency } from 'utils/strUtil';
import { productTypeToKoMap, redeliveryToKoMap } from '../../../common/enums';

export const columns: Column[] = [
	{
		field: 'orderItemId',
		label: '주문상세ID',
		visible: true,
	},
	{
		field: 'order.orderId',
		label: '주문ID',
		visible: true,
	},
	{
		field: 'order.mbrRefNo',
		label: '주문번호',
		visible: true,
	},
	{
		field: 'productType',
		label: '상품유형',
		visible: true,
		render: (value) => productTypeToKoMap[value],
	},
	{
		field: 'status',
		label: '상태',
		visible: true,
		render: (value) => getOrderItemStatusLabel(value) || '',
	},
	{
		field: 'seller.name',
		label: '판매자',
		visible: true,
	},
	{
		field: 'product.productId',
		label: '상품번호',
		visible: true,
		render: (value, field, row) => {
			const url = STORE_DOMAIN + '/product/' + value;
			return (
				<Link
					to={url}
					target="_blank"
					className="inline-block text-rose-600 px-6 py-2 rounded transition"
				>
					{`${row.product.id} (${row.product.productId})`}
				</Link>
			);
		},
	},
	{
		field: 'product.name',
		label: '주문 상품',
		visible: true,
		render: (value, field, row) => {
			return truncate(value, 10);
		}
	},
	{
		field: 'productOptionValue',
		label: '옵션',
		visible: true,
		render: (value, field, row) => {
			const combinationMap = row.attributeCombination?.combinationsMapping ?? [];
			const isEnglish = (str: string) => /^[a-zA-Z]/.test(str);
			combinationMap.sort((a, b) => {
				const aName = a.attribute?.attributeType?.name ?? '';
				const bName = b.attribute?.attributeType?.name ?? '';
				const aIsEng = isEnglish(aName);
				const bIsEng = isEnglish(bName);
				if (aIsEng && !bIsEng) return -1;
				if (!aIsEng && bIsEng) return 1;
				return aName.localeCompare(bName, 'en');
			});
			return combinationMap.map((item) => `${item.attribute?.attributeValue?.value ?? '-'}`).join('/');
		},
	},
	{
		field: 'quantity',
		label: '수량',
		visible: true,
	},
	{
		field: 'influencer',
		label: '인플루언서',
		visible: true,
		render: (value, field, row) => {
			return row.influencer?.name ?? '';
		},
	},
	{
		field: 'order.paymentMethod',
		label: '결제 방법',
		visible: true,
		render: mapPaymentMethod,
	},
	{
		field: 'price',
		label: '판매가',
		visible: true,
		render: (value, field, row) => {
			let basePrice = 0;

			// productType이 NORMAL이 아니면 discountPricePerProductType 사용
			if (row.productType && row.productType !== 'NORMAL' && row.discountPricePerProductType) {
				basePrice = Number(row.discountPricePerProductType) || 0;
			}
			// influencerDiscountPrice가 있으면 우선 사용.. discountPricePerProductType를 활용하면 안써도되려나..?
			else if (Number(row.influencerDiscountPrice)) {
				basePrice = Number(row.influencerDiscountPrice) || 0;
			}
			// 기본 계산: price - discountAmount
			else {
				const price = Number(row.price) || 0;
				const discountAmount = Number(row.discountAmount) || 0;
				basePrice = price - discountAmount;
			}

			// additionalPrice가 있으면 ProductType에 관계없이 더하기
			const additionalPrice = Number(row.attributeCombination?.additionalPrice) || 0;
			const finalPrice = basePrice + additionalPrice;

			return formatCurrency(finalPrice, 'ja');
		},
		align: 'right',
	},
	{
		field: 'order.shippingFee',
		label: '배송비',
		visible: true,
		render: (value) => formatCurrency(Number(value) || 0, 'ja'), // shippingGroup.shippingFee 사용
		align: 'right',
	},
	{
		field: 'order.usedPoints',
		label: '사용 포인트',
		visible: true,
		render: (value) => formatCurrency(Number(value) || 0, 'ja'),
		align: 'center',
	},
	{
		field: 'order.finalPayment',
		label: '최종 결제 금액',
		visible: true,
		render: (value) => formatCurrency(Number(value) || 0, 'ja'),
		align: 'center',
	},
	// {
	// 	field: "order.finalPayment",
	// 	label: "최종 결제금액",
	// 	visible: true,
	// 	render: (value) => formatCurrency(Number(value) || 0, "ja"), // 기본값 0
	// 	align: "right",
	// },
	{
		field: 'order.user.userId',
		label: '구매자',
		visible: true,
	},
	{
		field: 'recipientName',
		label: '수령인(한자)',
		visible: true,
	},
	{
		field: 'recipientHuriName',
		label: '수령인(후리가나)',
		visible: true,
	},
	{
		field: 'recipientPhone',
		label: '연락처',
		visible: true,
	},
	{
		field: 'shippingAddress',
		label: '배송지',
		visible: true,
		render: (value) => (truncate(value, 15) || '미입력'),
	},
	{
		field: 'shippingAddressDetail',
		label: '배송지 상세주소',
		visible: true,
		render: (value) => (truncate(value, 15) || '미입력'),
	},
	{
		field: 'shippingAddressZipCode',
		label: '배송지 우편번호',
		visible: true,
		render: (value) => (value && value.length > 15 ? `${value.slice(0, 15)}...` : value || '미입력'),
	},
	{
		field: 'shippingCompanyType',
		label: '배송사 유형',
		visible: true,
		// render: (value) => value || "없음",
	},
	{
		field: 'shippingCompany',
		label: '배송사',
		visible: true,
		// render: (value) => value || "없음",
	},
	{
		field: 'trackingNumber',
		label: '운송장 번호',
		visible: true,
		// render: (value) => value || "없음",
	},
	{
		field: 'deliveredAt',
		label: '배송완료일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'confirmedAt',
		label: '구매확정일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'createdAt',
		label: '주문일',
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
		field: 'order',
		label: '주문',
		visible: false,
	},
	{
		field: 'product',
		label: '주문',
		visible: false,
	},
	{
		field: 'seller',
		label: '판매자',
		visible: false,
	},
	{
		field: 'shippingGroup',
		label: '배송정보',
		visible: false,
	},
];

export const cancelManagementColumns: Column[] = [
	...columns.slice(0, 7),
	...columns.slice(11, 16),
	columns[7],
	columns[8],
	columns[9],
	columns[10],
	...columns.slice(16),
];

export const paymentColumns = [
	{
		field: 'paymentId',
		label: '결제ID',
		visible: true,
	},
	{
		field: 'paymentMethod',
		label: '결제 방법',
		visible: true,
		render: mapPaymentMethod,
	},
	{
		field: 'status',
		label: '상태',
		visible: true,
		render: mapPaymentStatus,
	},
	{
		field: 'amount',
		label: '결제 총액',
		visible: true,
	},
	{
		field: 'taxAmount',
		label: '세금 총액',
		visible: true,
	},
	{
		field: 'feeAmount',
		label: '수수료 금액',
		visible: true,
	},
	{
		field: 'taxFreeAmount',
		label: '세금 수수료 금액',
		visible: true,
	},
	{
		field: 'order.orderId',
		label: '주문 번호',
		visible: true,
	},
	{
		field: 'order.status',
		label: '주문 상태',
		visible: true,
		render: mapOrderStatus,
	},
	{
		field: 'order.recipientName',
		label: '결제자',
		visible: true,
	},
	{
		field: 'order.recipientPhone',
		label: '결제자 연락처',
		visible: true,
	},
	{
		field: 'createdAt',
		label: '결제일',
		visible: true,
		render: formatDateTime,
	},
];

export const redeliveryColumns: Column[] = [
	{
		field: 'redeliveryItemId',
		label: '재배송 ID',
		visible: true,
	},
	{
		field: 'orderItemId',
		label: '주문 상세 ID',
		visible: true,
	},
	{
		field: 'orderId',
		label: '주문 ID',
		visible: true,
	},
	{
		field: 'product.name',
		label: '상품명',
		visible: true,
		render: (value, field, row) => {
			return truncate(value, 10);
		},
	},
	{
		field: 'seller.name',
		label: '판매자명',
		visible: true,
	},
	{
		field: 'combinationId',
		label: '조합 ID',
		visible: false,
	},
	{
		field: 'userId',
		label: '사용자 ID',
		visible: false,
	},
	{
		field: 'status',
		label: '상태',
		visible: true,
		render: (value) => redeliveryToKoMap[value],
	},
	{
		field: 'quantity',
		label: '수량',
		visible: true,
	},
	{
		field: 'recipientName',
		label: '수령인',
		visible: true,
	},
	{
		field: 'recipientHuriName',
		label: '수령인(후리가나)',
		visible: true,
	},
	{
		field: 'phoneNumber',
		label: '연락처',
		visible: true,
	},
	{
		field: 'shippingAddressZipCode',
		label: '우편번호',
		visible: true,
	},
	{
		field: 'shippingAddress',
		label: '주소',
		visible: true,
		render: (value) => (truncate(value, 15) || '미입력'),
	},
	{
		field: 'shippingAddressDetail',
		label: '상세 주소',
		visible: true,
		render: (value) => (truncate(value, 15) || '미입력'),
	},
	{
		field: 'shippingCompanyType',
		label: '배송 타입',
		visible: true,
	},
	{
		field: 'shippingCompany',
		label: '배송사',
		visible: true,
	},
	{
		field: 'trackingNumber',
		label: '송장 번호',
		visible: true,
	},
	{
		field: 'deliveredAt',
		label: '배송 완료일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'createdAt',
		label: '주문일',
		visible: true,
		render: formatDateTime,
	},
	{
		field: 'updatedAt',
		label: '수정일',
		visible: false,
		render: formatDateTime,
	},
];
