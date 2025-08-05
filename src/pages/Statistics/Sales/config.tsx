import { Column } from "components/Table/Simple";

export const columns: Column[] = [
  {
    field: "productId",
    label: "상품 ID",
    visible: true,
  },
  {
    field: "productName",
    label: "상품 이름",
    visible: true,
  },
  {
    field: "sellerName",
    label: "셀러 이름",
    visible: true,
  },
  {
    field: "totalSalesCount",
    label: "총 판매 수",
    visible: true,
  },
  {
    field: "totalSalesAmount",
    label: "총 판매 금액",
    visible: true,
  },
  {
    field: "buyersCount",
    label: "구매자 수",
    visible: true,
  },
  {
    field: "repurchaseCount",
    label: "재구매 수",
    visible: true,
  },
  {
    field: "wishlistCount",
    label: "위시리스트 추가 수",
    visible: true,
  },
  {
    field: "cartAddCount",
    label: "장바구니 추가 수",
    visible: true,
  },
  {
    field: "reviewCount",
    label: "리뷰 수",
    visible: true,
  },
  {
    field: "totalReviewRating",
    label: "총 리뷰 평점",
    visible: true,
  },
  {
    field: "latestSoldTime",
    label: "최근 판매 시간",
    visible: true,
    render: (value: string | null | undefined) => value ? new Date(value).toLocaleString() : "",
  },
];