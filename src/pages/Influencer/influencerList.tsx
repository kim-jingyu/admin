import authClient from "apis/auth";
import Card from "components/Card";
import IconButton from "components/Form/Button/Icon";
import PagingTable from "components/Table/Paging";
import { voidPagingTableData } from "components/Table/Paging/helper";
import PageTitle from "components/Title/Page";
import { URI } from "common/path";
import _ from "lodash";
import React, { useEffect, useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { influencerListColumns } from "./config";
import {Search} from "lucide-react";
import Modal from "components/Modal";
import Button from "components/Form/Button";
import {commonClient} from "../../apis/common";
import Select, {SelectItem} from "components/Form/Select";
import Input from "../../components/Form/Input";
import {randomString} from "../../utils/math";

interface InfluencerSearchRequest {
	[key: string]: string | string[] | undefined;
	influencerId: string,
	referralCode: string,
	name: string,
}

interface ProductSearchRequest {
    [key: string]: string | string[] | undefined;
    productName: string,
}

const InfluencerList = () => {
	const [inputFilters, setInputFilters] = useState<InfluencerSearchRequest>({
		influencerId: "",
		referralCode: "",
		name: "",
	})
    const [productInputFilters, setProductInputFilters] = useState<ProductSearchRequest>({
        productName: "",
    })
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [searchFilters, setSearchFilters] = useState<InfluencerSearchRequest>();
	const [deleteInfluencerPrompt, setDeleteInfluencerPrompt] = useState(false);
	const [shipInfluencerSponsorProductModal, setShipInfluencerSponsorProductModal] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
    const [selectedInfluencerId, setSelectedInfluencerId] = useState<string>();
	const navigate = useNavigate();
    const [form, setForm] = useState({
        influencerId: "",
        productId: "",
        quantity: "",
        phoneNumber: "",
        shippingAddress: "",
        shippingAddressDetail: "",
        shippingAddressZipCode: "",
    });
    const [loading, setLoading] = useState(false);
    const [productOptions, setProductOptions] = useState<SelectItem[]>([]);
    const [selectedProduct, setSelectedProduct] = useState<SelectItem | null>(null);
    const [selectedInfluencerName, setSelectedInfluencerName] = useState<string>('');
    const [selectedInfluencerHuriName, setSelectedInfluencerHuriName] = useState<string>('');

	const debouncedSetSearchFilters = useMemo(
		() =>
			_.debounce((filters: InfluencerSearchRequest) => {
				setSearchFilters(filters);
			}, 500),
		[]
	);

    const debouncedSetProductSearchFilters = useMemo(
        () =>
            _.debounce((filters: ProductSearchRequest) => {
                searchProduct(filters);
            }, 500),
        []
    );

    useEffect(() => {
        debouncedSetProductSearchFilters(productInputFilters);
    }, [productInputFilters, debouncedSetProductSearchFilters]);

	useEffect(() => {
		debouncedSetSearchFilters(inputFilters);
	}, [inputFilters, debouncedSetSearchFilters]);

	useEffect(() => {
		setRefreshKey(_.uniqueId());
	}, [searchFilters]);

    useEffect(() => {
        if (selectedProduct?.data) {
            setForm((prev) => ({ ...prev, productId: selectedProduct.data.productId }));
        }
    }, [selectedProduct]);

    const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setForm((prev) => ({ ...prev, [name]: value }));
    };

    const handleSubmit = async () => {
        try {
            setLoading(true);
            await authClient.post("/shipping/influencer-shipments", {
                ...form,
                productId: Number(form.productId),
                quantity: Number(form.quantity),
                influencerId: selectedInfluencerId,
                recipientName: selectedInfluencerName,
                recipientHuriName: selectedInfluencerHuriName,
            });
            toast.success("협찬 상품 배송이 등록되었습니다.");
            setShipInfluencerSponsorProductModal(false);
            setRefreshKey(randomString());
            setProductInputFilters({
                productName: "",
            })
            setInputFilters({
                influencerId: "",
                referralCode: "",
                name: "",
            });
            setSearchFilters({
                influencerId: "",
                referralCode: "",
                name: "",
            });
            setForm({
                influencerId: "",
                productId: "",
                quantity: "",
                phoneNumber: "",
                shippingAddress: "",
                shippingAddressDetail: "",
                shippingAddressZipCode: "",
            });
            setSelectedProduct(null);
        } catch (err) {
            toast.error("등록 중 오류가 발생했습니다.");
        } finally {
            setLoading(false);
        }
    };

    const fetchData = async (page: number, limit: number, filters?: InfluencerSearchRequest) => {
		try {
			const params = {
				page,
				limit,
				influencerId: filters?.influencerId,
				referralCode: filters?.referralCode,
				name: filters?.name,
			};
			const ret = await authClient.get(`/influencers`, { params });
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error("[fetchData] error", e);
			return voidPagingTableData;
		}
	};

    const searchProduct = async (filters: ProductSearchRequest) => {
        try {
            const params = {
                productName: filters?.productName
            }

            const response = await commonClient.get('/products/search', {params});

            const items = response.data?.data?.items ?? [];
            setProductOptions(items.map((p: any) => ({ name: p.name, data: p, avatar: p.imageUrl })));
        } catch (e) {
            if (e instanceof Error) {
                console.error(e.stack);
                setProductOptions([]);
            }
        }
    }

	const onDelete = async (data) => {
		setDeleteInfluencerPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteInfluencer = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/influencers/${deleteTarget.influencerId}`);
			toast.success("인플루언서가 성공적으로 삭제되었습니다");
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error("[onDelete] error", e);
			toast.error("인플루언서 삭제에 실패했습니다");
		} finally {
			setDeleteInfluencerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	}

	const columnInfosWithTask = [
        {
            field: "checkbox",
            label: "",
            visible: true,
            width: " 40",
            render: (value: any, field: string, row: any) => (
                <input
                    type="checkbox"
                    checked={selectedInfluencerId === row.influencerId}
                    onChange={(e) => {
                        setSelectedInfluencerId((prev) =>
                            e.target.checked ? row.influencerId : "",
                        );
                        setSelectedInfluencerName(row.name ?? '');
                    }}
                />
            ),
        },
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

	const sentence = `추천 코드는 중복되지 않게 작성해주세요.`;

	const handleCancel = () => {
		setDeleteInfluencerPrompt(false);
		setInputValue('');
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서목록</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{sentence}</p>
				<div className="mb-6">
					<div className="flex items-center px-3 py-2 border border-gray-300 rounded-md bg-white shadow-sm gap-3">
						<Search className="w-4 h-4 text-gray-400" />
						<input
							type="text"
							placeholder="인플루언서 ID"
							value={inputFilters?.influencerId}
							onChange={(e) => setInputFilters({ ...inputFilters, influencerId: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="추천코드"
							value={inputFilters?.referralCode}
							onChange={(e) => setInputFilters({ ...inputFilters, referralCode: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
						<input
							type="text"
							placeholder="이름"
							value={inputFilters?.name}
							onChange={(e) => setInputFilters({ ...inputFilters, name: e.target.value })}
							className="flex-1 bg-transparent outline-none text-sm placeholder-gray-400"
						/>
					</div>
                </div>
                <div className="flex justify-end space-x-2 mb-1">
                    <Button onButtonClicked={() => setShipInfluencerSponsorProductModal(true)}>인플루언서 협찬 상품 배송</Button>
                </div>
				{/* <GeneralTaskList columnInfos={columnInfosWithTask} randomKeyExternal={refreshKey}></GeneralTaskList> */}

				<PagingTable
					refreshKey={refreshKey}
					fetchData={fetchData}
					additionalParams={searchFilters}
					columns={columnInfosWithTask}
					createUrl={URI.INFLUENCER_EDITOR}
					isCrudable={true}
					isEditable={false}
					onDelete={onDelete}
					windowSize={100}
				/>
			</div>

			{deleteInfluencerPrompt && (
				<Modal title="삭제 확인" onClose={() => setDeleteInfluencerPrompt(false)}>
					<div className="p-4 space-y-4">
						<p className="mb-4">
							삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.
						</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
						<button onClick={handleCancel} className="px-4 py-2 border rounded">
							취소
						</button>
						<button
							onClick={deleteInfluencer}
							className="px-4 py-2 bg-red-500 text-white rounded"
						>
							삭제
						</button>
						</div>
					</div>
				</Modal>
			)}
            {shipInfluencerSponsorProductModal && (
                <Modal
                    title="인플루언서 협찬 상품 배송"
                    onClose={() => setShipInfluencerSponsorProductModal(false)}
                >
                    <div className="p-6 space-y-5">
                        {/* 인플루언서 ID */}
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">인플루언서 ID</label>
                            <Input
                                name="influencerId"
                                value={selectedInfluencerId}
                                placeholder="인플루언서 ID"
                                disabled={true}
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">인플루언서 이름(한자)</label>
                            <Input
                                name="recipientName"
                                value={selectedInfluencerName}
                                placeholder="인플루언서 이름(한자)"
                                onChange={(value) => setSelectedInfluencerName(value)}
                            />
                        </div>

                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">인플루언서 이름(후리가나)</label>
                            <Input
                                name="recipientName"
                                value={selectedInfluencerHuriName}
                                placeholder="인플루언서 이름(후리가나)"
                                onChange={(value) => setSelectedInfluencerHuriName(value)}
                            />
                        </div>

                        {/* 상품 검색 */}
                        <div className="flex flex-col gap-1">
                            <div>
                                <label className="text-sm font-medium text-gray-700">상품 검색</label>
                                <input
                                    name="productName"
                                    value={productInputFilters?.productName}
                                    onChange={(e) =>
                                        setProductInputFilters({ ...productInputFilters, productName: e.target.value })
                                    }
                                    placeholder="상품 이름을 입력하세요"
                                    className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="text-sm font-medium text-gray-700">상품 선택</label>
                                <Select
                                    upperLabel={null}
                                    items={productOptions}
                                    selectedItem={selectedProduct}
                                    onChange={(item) => setSelectedProduct(item)}
                                />
                            </div>
                        </div>

                        {/* 수량 */}
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">수량</label>
                            <input
                                name="quantity"
                                type="number"
                                value={form.quantity}
                                onChange={handleChange}
                                placeholder="수량 입력"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                        </div>

                        {/* 연락처 */}
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">전화번호</label>
                            <input
                                name="phoneNumber"
                                value={form.phoneNumber}
                                onChange={handleChange}
                                placeholder="01012345678"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                        </div>

                        {/* 주소 */}
                        <div className="flex flex-col gap-1">
                            <label className="text-sm font-medium text-gray-700">주소</label>
                            <input
                                name="shippingAddress"
                                value={form.shippingAddress}
                                onChange={handleChange}
                                placeholder="주소"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                            <input
                                name="shippingAddressDetail"
                                value={form.shippingAddressDetail}
                                onChange={handleChange}
                                placeholder="상세 주소"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                            <input
                                name="shippingAddressZipCode"
                                value={form.shippingAddressZipCode}
                                onChange={handleChange}
                                placeholder="우편번호"
                                className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
                            />
                        </div>

                        {/* 버튼 */}
                        <div className="flex justify-end gap-3 pt-4 border-t">
                            <button
                                onClick={() => setShipInfluencerSponsorProductModal(false)}
                                className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
                            >
                                취소
                            </button>
                            <button
                                onClick={handleSubmit}
                                disabled={loading}
                                className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 disabled:opacity-50 transition"
                            >
                                {loading ? "저장 중..." : "등록"}
                            </button>
                        </div>
                    </div>
                </Modal>
            )}
		</Card>
	);
};

export default InfluencerList;
