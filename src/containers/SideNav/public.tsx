import React from 'react';
import SideNav from 'components/SideNav';
import { URI } from 'common/path';

const menus = [
	{
		title: '직원관리',
		subMenus: [
			{
				title: '직원목록',
				to: '/admin/lists',
			},
		],
	},
	{
		title: '판매자관리',
		subMenus: [
			{
				title: '판매자목록',
				to: URI.SELLER_LIST,
			},
			{
				title: '매니저목록',
				to: URI.SELLER_MANAGER_LIST,
			},
			{
				title: '플랫폼수수료',
				to: '/seller/fee',
			},
			// {
			//     title: "판매자리뷰",
			//     to: "/seller/review",
			// },
		],
	},
	{
		title: '인플루언서관리',
		subMenus: [
			{
				title: '인플루언서목록',
				to: URI.INFLUENCER_LIST,
			},
			{
				title: '인플루언서상품',
				to: URI.INFLUENCER_PRODUCT_LIST,
			},
			{
				title: '인플루언서예약상품관리',
				to: URI.INFLUENCER_PRE_SALE_PRODUCT_LIST,
			},
			{
				title: '협찬 상품 배송',
				to: URI.INFLUENCER_SPONSOR_LIST,
			},
		],
	},
	{
		title: '사용자관리',
		subMenus: [
			{
				title: '회원목록',
				to: '/user/lists',
			},
			{
				title: '포인트 내역',
				to: '/user/point-history',
			},
			{
				title: '리뷰관리',
				to: '/user/review/management',
			},
		],
	},
	{
		title: '서비스관리',
		subMenus: [
			// {
			// 	title: "프로모션",
			// 	to: "/promotion/promotion",
			// },
			{
				title: '배너',
				to: '/promotion/banner',
			},
			{
				title: '쿠폰',
				to: '/promotion/coupon',
			},
			{
				title: '팝업 배너',
				to: '/promotion/pop-up-banner',
			},
		],
	},
	{
		title: '카테고리관리',
		subMenus: [
			{
				title: '카테고리목록',
				to: URI.CATEGORY_LIST,
			},
			{
				title: '카테고리정렬',
				to: URI.CATEGORY_SORT,
			},
			{
				title: '속성유형관리',
				to: URI.ATTRIBUTE_TYPE_LIST,
			},
			{
				title: '속성값카테고리관리',
				to: URI.ATTRIBUTE_CATEGORY_LIST,
			},
			{
				title: '속성값관리',
				to: URI.ATTRIBUTE_VALUE_LIST,
			},
			{
				title: '측정필드관리',
				to: URI.MEASUREMENT_FIELD_LIST,
			},
			// {
			// 	title: "측정값관리",
			// 	to: URI.MEASUREMENT_VALUE_LIST,
			// },
		],
	},
	{
		title: '상품관리',
		subMenus: [
			{
				title: '상품목록',
				to: '/product/lists',
			},
			{
				title: '예약상품목록',
				to: '/product/pre-sale-product/list',
			},
			{
				title: '상품검수',
				to: '/product/approval',
			},
			{
				title: '예약상품검수',
				to: '/product/pre-sale-product/approval',
			},
			{
				title: '모든버전상품',
				to: '/product/all-version',
			},
			{
				title: '추천상품목록',
				to: '/product/recommend',
			},
			{
				title: '프로모션상품목록',
				to: '/product/promotion',
			},
			{
				title: '재고관리',
				to: '/product/quantity/management',
			},
		],
	},
	{
		title: '주문관리',
		subMenus: [
			{
				title: '주문목록',
				to: '/order/lists',
			},
			{
				title: '배송관리',
				to: '/order/delivery',
			},
			{
				title: '구매확정목록',
				to: '/order/confirm',
			},
			{
				title: '취소관리',
				to: '/order/cancel',
			},
			{
				title: '반품관리',
				to: '/order/return',
			},
			{
				title: '교환관리',
				to: '/order/exchange',
			},
			{
				title: '결제목록',
				to: '/order/payment/list',
			},
			{
				title: '재배송관리',
				to: '/order/redelivery',
			},
		],
	},
	{
		title: '정산관리',
		subMenus: [
			{
				title: '셀러구매정산목록',
				to: '/settlement/seller/purchase',
			},
			{
				title: '셀러월별정산목록',
				to: '/settlement/seller/monthly',
			},
			{
				title: '인플루언서구매정산목록',
				to: '/settlement/influencer/purchase',
			},
			{
				title: '인플루언서월별정산목록',
				to: '/settlement/influencer/monthly',
			},
		],
	},
	{
		title: '통계',
		subMenus: [
			{
				title: '전체 매출통계',
				to: '/statistics/sales/whole',
			},
			{
				title: '상품별 매출통계',
				to: '/statistics/sales/products',
			},
			{
				title: '셀러별 매출통계',
				to: '/statistics/sales/sellers',
			},
			{
				title: '셀러별 매출합 통계',
				to: '/statistics/sales/seller-total',
			},
			{
				title: '인플루언서별 매출통계',
				to: '/statistics/sales/influencers',
			},
			{
				title: '인플루언서별 매출합 통계',
				to: '/statistics/sales/influencer-total',
			},
			{
				title: '회원분석',
				to: '/statistics/members',
			},
			{
				title: '상품분석',
				to: '/statistics/products',
			},
		],
	},
	{
		title: '내정보',
		to: '/profile',
	},
	// {
	//     title: "Order",
	//     subMenus: [
	//         {
	//             title: "Shopping Cart",
	//             to: "/order/shopping-cart",
	//         },
	//         {
	//             title: "Checkout",
	//             to: "/order/checkout",
	//         },
	//         {
	//             title: "History",
	//             to: "/order/history",
	//         },
	//         {
	//             title: "Summaries",
	//             to: "/order/summaries",
	//         },
	//     ],
	// }
];

export default () => {
	return <SideNav menus={menus}></SideNav>;
};
