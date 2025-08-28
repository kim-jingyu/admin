export const formatKRW = (value: string | number) => {
  if (value == null) return "-";
  const intValue = Math.floor(Number(value));
  return new Intl.NumberFormat("ko-KR", {
    style: "currency",
    currency: "KRW",
    maximumFractionDigits: 0,
  }).format(intValue);
};

export const formatJPY = (value: string | number) => {
  if (value == null) return "-";
  const intValue = Math.floor(Number(value));
  return new Intl.NumberFormat("ja-JP", {
    style: "currency",
    currency: "JPY",
    maximumFractionDigits: 0,
  }).format(intValue);
};