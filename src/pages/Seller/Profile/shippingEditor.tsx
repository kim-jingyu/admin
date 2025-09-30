import authClient from "apis/auth";
import React, {useEffect, useState} from "react";
import {useNavigate, useParams} from "react-router-dom";
import {toast} from "react-toastify";
import Card from "components/Card";
import PageTitle from "components/Title/Page";
import IconButton from "../../../components/Form/Button/Icon";
import papagoIcon from "../../../assets/logo/papago.png";
import Select from "../../../components/Form/Select";
import {ShippingType} from "../../../share/enum/shipping-type.enum";

const SellerShippingEditor = () => {
	const [shippingPolicy, setShippingPolicy] = useState({
		minimumOrderAmount: 0,
		shippingFee: 0,
        shippingType: ShippingType.ETC,
		freeShippingThreshold: null,
		estimatedDeliveryTime: "",
		returnPeriod: 7,
		returnConditions: "",
        sellerName: "",
	});
	const [hasPolicy, setHasPolicy] = useState<boolean | null>(null); // 정책 존재 여부
	const [loading, setLoading] = useState(true);
	const navigate = useNavigate();
	const { sellerId } = useParams();

    const shippingTypeLabels: Record<ShippingType, string> = {
        [ShippingType.TRACXLOGIS_39F]: "39F 배송대행 (트랙스로지스)",
        [ShippingType.TRACXLOGIS_SELLER]: "판매자 직접 배송 (트랙스로지스)",
        [ShippingType.SHIPNERGY_SELLER]: "판매자 직접 배송 (쉽너지)",
        [ShippingType.ETC]: "기타",
    };

    const shippingItems = Object.entries(shippingTypeLabels).map(([value, name]) => ({
        name,  // 한국어로 보이는 값
        value, // enum 값 (내부 데이터)
    }));

	useEffect(() => {
		authClient
			.get(`/shipping-policies/${sellerId}`)
			.then((res) => {
				const policy = res.data?.data?.item;
				if (policy) {
					setShippingPolicy({
						minimumOrderAmount: policy.minimumOrderAmount || 0,
						shippingFee: policy.shippingFee || 0,
                        shippingType: policy.shippingType || ShippingType.ETC,
						freeShippingThreshold: policy.freeShippingThreshold,
						estimatedDeliveryTime: policy.estimatedDeliveryTime || "",
						returnPeriod: policy.returnPeriod || 7,
						returnConditions: policy.returnConditions || "",
                        sellerName: policy.sellerName || "",
					});
					setHasPolicy(true);
				} else {
					setHasPolicy(false); // 정책이 없는 경우
				}
				setLoading(false);
			})
			.catch((err) => {
				console.error(err);
				setHasPolicy(false); // 에러 시 정책 없음으로 간주
				setLoading(false);
			});
	}, []);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
		const { name, value } = e.target;
		setShippingPolicy((prev) => ({
			...prev,
			[name]:
				name === "minimumOrderAmount" || name === "shippingFee" || name === "freeShippingThreshold" || name === "returnPeriod"
					? Number(value)
					: value,
		}));
	};

	const handleSubmit = async (e: React.FormEvent) => {
		e.preventDefault();
		try {
			if (hasPolicy) {
				// 기존 정책이 있으면 PATCH로 업데이트
				await authClient.patch(`/shipping-policies/${sellerId}`, shippingPolicy);
				toast.success("배송 정보가 성공적으로 업데이트되었습니다.");
			} else {
				// 정책이 없으면 POST로 생성
				await authClient.post(`/shipping-policies/${sellerId}`, shippingPolicy);
				toast.success("배송 정보가 성공적으로 생성되었습니다.");
				setHasPolicy(true); // 생성 후 상태 업데이트
			}
			navigate(`/seller/${sellerId}/profile`);
		} catch (err) {
			console.error(err);
			toast.error(hasPolicy ? "배송 정보 업데이트에 실패했습니다." : "배송 정보 생성에 실패했습니다.");
		}
	};

	if (loading) return <div className="text-center mt-10 text-lg">Loading...</div>;

	return (
		<Card>
			<div className="p-6">
				<PageTitle>{hasPolicy ? "배송 정보 수정" : "배송 정보 설정"}</PageTitle>
				<form onSubmit={handleSubmit} className="mt-6 space-y-6">
					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                            <div className="flex items-center justify-start">
                                <label className="text-sm font-medium text-gray-700">상호명(영어)</label>
                                <span className="text-xs text-gray-500 ml-2">* 영어, 띄어쓰기 사용 가능</span>
                            </div>
                            <input
                                name="sellerName"
                                value={shippingPolicy?.sellerName}
                                onChange={handleChange}
                                className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                            />
                        </div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">최소 주문 금액 (¥)</label>
							<input
								type="number"
								name="minimumOrderAmount"
								value={Math.trunc(shippingPolicy.minimumOrderAmount)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">배송비 (¥)</label>
							<input
								type="number"
								name="shippingFee"
								value={Math.trunc(shippingPolicy.shippingFee)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
                        <div className="space-y-2">
                            <Select
                                upperLabel="배송유형 선택"
                                items={shippingItems.map((item) => ({ name: item.name }))}
                                selectedItem={{ name: shippingTypeLabels[shippingPolicy.shippingType] }}
                                onChange={(item) => {
                                    const selectedEntry = Object.entries(shippingTypeLabels).find(
                                        ([, label]) => label === item.name
                                    );
                                    if (selectedEntry) {
                                        const [value] = selectedEntry;
                                        setShippingPolicy((prev) => ({
                                            ...prev,
                                            shippingType: value as ShippingType,
                                        }));
                                    }
                                }}
                            />
                        </div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
                            <label className="block text-sm font-medium text-gray-700">무료 배송 유무</label>
                            <div className="flex items-center space-x-4">
                                {["paid", "free"].map((type) => {
                                    const isFree = type === "free";
                                    return (
                                        <label key={type} className="flex items-center space-x-1">
                                            <input
                                                type="radio"
                                                name="shippingType"
                                                value={type}
                                                checked={isFree ? shippingPolicy.freeShippingThreshold !== null : shippingPolicy.freeShippingThreshold === null}
                                                onChange={() =>
                                                    setShippingPolicy((prev) => ({
                                                        ...prev,
                                                        freeShippingThreshold: isFree ? prev.freeShippingThreshold ?? 0 : null,
                                                    }))
                                                }
                                            />
                                            <span>{isFree ? "있음" : "없음"}</span>
                                        </label>
                                    );
                                })}
                            </div>

                            {shippingPolicy.freeShippingThreshold !== null && (
                                <div className="mt-2">
                                    <label className="block text-sm font-medium text-gray-700">무료 배송 기준 금액 (¥)</label>
                                    <input
                                        type="number"
                                        name="freeShippingThreshold"
                                        value={Math.trunc(shippingPolicy.freeShippingThreshold)}
                                        onChange={(e) =>
                                            setShippingPolicy((prev) => ({
                                                ...prev,
                                                freeShippingThreshold: Number(e.target.value),
                                            }))
                                        }
                                        className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                                        min="0"
                                    />
                                </div>
                            )}
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">예상 배송 기간 (일)</label>
							<input
								type="text"
								name="estimatedDeliveryTime"
								value={shippingPolicy.estimatedDeliveryTime}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								placeholder="예: 3-5일"
							/>
						</div>
					</div>

					<div className="grid grid-cols-1 md:grid-cols-2 gap-6">
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">반품 가능 기간 (일)</label>
							<input
								type="number"
								name="returnPeriod"
								value={Math.trunc(shippingPolicy.returnPeriod)}
								onChange={handleChange}
								className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
								min="0"
							/>
						</div>
						<div className="space-y-2">
							<label className="block text-sm font-medium text-gray-700">반품 조건</label>
                            <div className="relative px-2 py-1.5 flex justify-between items-center">
                                <textarea
                                    name="returnConditions"
                                    value={shippingPolicy.returnConditions}
                                    onChange={handleChange}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-md shadow-sm focus:outline-none focus:ring-2 focus:ring-rose-500 focus:border-rose-500"
                                    rows={3}
                                    placeholder="예: 미개봉 상품에 한함"
                                />
                                <div className="absolute top-[4px] right-[6px]" onClick={(e) => {
                                    e.stopPropagation();
                                    e.preventDefault();
                                    window.open(
                                        shippingPolicy.returnConditions.length < 200
                                            ? `https://papago.naver.com/?sk=ko&tk=ja&hn=0&st=${encodeURIComponent(shippingPolicy.returnConditions)}`
                                            : "https://papago.naver.com/?sk=ko&tk=ja",
                                        "newWindow",
                                        "width=600, height=800, toolbar=no, menubar=no, scrollbars=no, resizable=no, location=no, directories=no, status=no",
                                    );
                                }}>
                                    <IconButton
                                        paddingClassName="p-[2px]"
                                        classNames="align-sub"
                                        onButtonClicked={() => {}}
                                    >
                                        <div className="size-6">
                                            <img src={papagoIcon} alt="번역" className="w-6 h-6" />
                                        </div>
                                    </IconButton>
                                </div>
                            </div>
						</div>
					</div>

					<div className="flex justify-end space-x-3 pt-4">
						<button
							type="button"
							onClick={() => navigate(`/seller/${sellerId}/profile`)}
							className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md shadow-sm hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							취소
						</button>
						<button
							type="submit"
							className="px-4 py-2 text-sm font-medium text-white bg-rose-600 border border-transparent rounded-md shadow-sm hover:bg-rose-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-rose-500"
						>
							{hasPolicy ? "저장" : "생성"}
						</button>
					</div>
				</form>
			</div>
		</Card>
	);
};

export default SellerShippingEditor;
