import authClient from 'apis/axios/auth';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import { URI } from 'common/path';
import _ from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { influencerListColumns } from './config';
import { Search } from 'lucide-react';
import Modal from 'components/Modal';
import Button from 'components/Form/Button';
import Select, { SelectItem } from 'components/Form/Select';
import Input from '../../components/Form/Input';
import { randomString } from '../../utils/math';
import { AxiosError, HttpStatusCode } from 'axios';

interface InfluencerSearchRequest {
	[key: string]: string | string[] | undefined;
	influencerId: string;
	referralCode: string;
	name: string;
}

interface ProductSearchRequest {
	[key: string]: string | string[] | undefined;
	productName: string;
}

interface ProductCombinationAttribute {
	combinationId: number;
	label: string;
}

const INITIAL_ADDRESS_STATE = {
	name: '',
	huriName: '',
	recipientEmail: '',
	phoneNumber: '',
	zipCode: '',
	state: '',
	city: '',
	street: '',
	address: '',
};

const INITIAL_FORM_STATE = {
	influencerId: '',
	recipientName: '',
	recipientHuriName: '',
	phoneNumber: '',
	shippingAddress: '',
	shippingAddressDetail: '',
	shippingAddressZipCode: '',
};

const INITIAL_SPONSORSHIP_ITEM_DRAFT = {
	combinationId: null as number | null,
	optionText: '',
	quantity: '1',
};

interface InfluencerSponsorshipShipmentItem {
	productId: number;
	combinationId: number;
	quantity: number;
	optionText?: string;
	productName: string;
	optionLabel: string;
}

const InfluencerList = () => {
	const [inputFilters, setInputFilters] = useState<InfluencerSearchRequest>({
		influencerId: '',
		referralCode: '',
		name: '',
	});
	const [productInputFilters, setProductInputFilters] = useState<ProductSearchRequest>({
		productName: '',
	});
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [searchFilters, setSearchFilters] = useState<InfluencerSearchRequest>();
	const [shipInfluencerSponsorProductModal, setShipInfluencerSponsorProductModal] = useState(false);
	const [influencerAddressModal, setInfluencerAddressModal] = useState(false);
	const [selectedInfluencerId, setSelectedInfluencerId] = useState<string>();
	const navigate = useNavigate();
	const [form, setForm] = useState(INITIAL_FORM_STATE);
	const [sponsorshipItemDraft, setSponsorshipItemDraft] = useState(INITIAL_SPONSORSHIP_ITEM_DRAFT);
	const [sponsorshipItems, setSponsorshipItems] = useState<InfluencerSponsorshipShipmentItem[]>([]);
	const [addressForm, setAddressForm] = useState(INITIAL_ADDRESS_STATE);
	const [loading, setLoading] = useState(false);
	const [productOptions, setProductOptions] = useState<SelectItem[]>([]);
	const [combinationAttribute, setCombinationAttribute] = useState<Map<number, ProductCombinationAttribute[]>>(new Map());
	const [selectedProduct, setSelectedProduct] = useState<SelectItem | null>(null);
	const [showZipCodeModal, setShowZipCodeModal] = useState(false);
	const [zipCodeInput, setZipCodeInput] = useState('');
	const [suggestions, setSuggestions] = useState<Array<{ zipCode: string; state: string; city: string; street: string }>>([]);
	const [addressEditMode, setAddressEditMode] = useState(false);
	const [items, setItems] = useState<any[]>([]);
	const [selectedRowKeys, setSelectedRowKeys] = useState<Set<string>>(new Set());

	const influencerAddressRegistrationMap = useMemo(() => {
		if (!items || items.length === 0) return new Map<string, boolean>();
		return new Map(items.map((item) => [String(item.influencerId), Boolean(item.isAddressEnrolled)]));
	}, [items]);

	const debouncedSetSearchFilters = useMemo(
		() =>
			_.debounce((filters: InfluencerSearchRequest) => {
				setSearchFilters(filters);
			}, 500),
		[],
	);

	const debouncedSetProductSearchFilters = useMemo(
		() =>
			_.debounce((filters: ProductSearchRequest) => {
				searchProduct(filters);
			}, 500),
		[],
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
		if (!selectedProduct?.data?.id) return;
		const combos = combinationAttribute.get(selectedProduct.data.id);
		if (combos?.length === 1) {
			setSponsorshipItemDraft((d) => ({ ...d, combinationId: combos[0].combinationId }));
		} else {
			setSponsorshipItemDraft((d) => ({ ...d, combinationId: null }));
		}
	}, [selectedProduct, combinationAttribute]);

	useEffect(() => {
		if (!showZipCodeModal) return;
		const timeout = setTimeout(() => {
			if (zipCodeInput) {
				searchAddress(zipCodeInput);
			}
		}, 500);
		return () => clearTimeout(timeout);
	}, [zipCodeInput, showZipCodeModal]);

	const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
		const { name, value } = e.target;
		setForm((prev) => ({ ...prev, [name]: value }));
	};

	const addSponsorshipItem = () => {
		if (!selectedProduct?.data) {
			toast.warning('상품을 선택해주세요.');
			return;
		}
		const productInternalId = selectedProduct.data.id;
		const combos = combinationAttribute.get(productInternalId);
		if (!combos || combos.length === 0) {
			toast.warning('옵션 정보를 불러올 수 없는 상품입니다. 상품 검색으로 다시 선택해주세요.');
			return;
		}
		if (sponsorshipItemDraft.combinationId == null) {
			toast.warning('옵션을 선택해주세요.');
			return;
		}
		const productBusinessId = Number(selectedProduct.data.productId);
		if (!Number.isFinite(productBusinessId)) {
			toast.warning('상품 ID가 올바르지 않습니다.');
			return;
		}
		const qty = Number(sponsorshipItemDraft.quantity);
		if (!Number.isFinite(qty) || qty < 1) {
			toast.warning('수량은 1 이상의 숫자로 입력해주세요.');
			return;
		}
		const optionText = sponsorshipItemDraft.optionText.trim();
		const optionLabel = combos.find((c) => c.combinationId === sponsorshipItemDraft.combinationId)?.label ?? '';
		const newItem: InfluencerSponsorshipShipmentItem = {
			productId: productBusinessId,
			combinationId: sponsorshipItemDraft.combinationId,
			quantity: qty,
			productName: String(selectedProduct.name ?? selectedProduct.data.name ?? ''),
			optionLabel,
			...(optionText ? { optionText } : {}),
		};
		setSponsorshipItems((prev) => {
			const existingIndex = prev.findIndex(
				(item) =>
					item.productId === newItem.productId &&
					item.combinationId === newItem.combinationId &&
					(item.optionText ?? '') === (newItem.optionText ?? ''),
			);

			if (existingIndex === -1) {
				return [...prev, newItem];
			}

			return prev.map((item, index) =>
				index === existingIndex ? { ...item, quantity: item.quantity + newItem.quantity } : item,
			);
		});
		setSponsorshipItemDraft(INITIAL_SPONSORSHIP_ITEM_DRAFT);
		setSelectedProduct(null);
	};

	const removeSponsorshipItem = (index: number) => {
		setSponsorshipItems((prev) => prev.filter((_, i) => i !== index));
	};

	const handleSubmit = async () => {
		if (sponsorshipItems.length === 0) {
			toast.warning('배송할 상품을 한 개 이상 추가해주세요.');
			return;
		}
		try {
			setLoading(true);
			await authClient.post('/shipping/influencer-shipments', {
				influencerId: selectedInfluencerId,
				recipientName: form.recipientName,
				recipientHuriName: form.recipientHuriName,
				phoneNumber: form.phoneNumber,
				shippingAddress: form.shippingAddress,
				shippingAddressDetail: form.shippingAddressDetail || undefined,
				shippingAddressZipCode: form.shippingAddressZipCode,
				items: sponsorshipItems.map(({ productId, combinationId, quantity, optionText }) => ({
					productId,
					combinationId,
					quantity,
					...(optionText ? { optionText } : {}),
				})),
			});
			toast.success('협찬 상품 배송이 등록되었습니다.');
			setShipInfluencerSponsorProductModal(false);
			setRefreshKey(randomString());
			setProductInputFilters({
				productName: '',
			});
			setInputFilters({
				influencerId: '',
				referralCode: '',
				name: '',
			});
			setSearchFilters({
				influencerId: '',
				referralCode: '',
				name: '',
			});
			setForm(INITIAL_FORM_STATE);
			setSponsorshipItemDraft(INITIAL_SPONSORSHIP_ITEM_DRAFT);
			setSponsorshipItems([]);
			setSelectedProduct(null);
			setSelectedRowKeys(new Set());
			setSelectedInfluencerId('');
		} catch (err) {
			toast.error('협찬 상품 배송 등록에 실패했습니다. 모든 항목을 올바르게 입력했는지 확인해주세요.');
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
			const items = ret.data.data.items;
			setItems(items);

			return {
				items,
				page: ret.data.data.page || page,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error('[fetchData] error', e);
			return voidPagingTableData;
		}
	};

	const searchProduct = async (filters: ProductSearchRequest) => {
		try {
			const params = {
				productName: filters?.productName,
			};

			const response = await authClient.get('/products/search-with-options', { params });

			const items = response.data?.data?.items ?? [];
			setProductOptions(items.map((p: any) => ({ name: p.name, data: p, avatar: p.imageUrl })));
			const combinationMap = new Map<number, ProductCombinationAttribute[]>();

			items.forEach((product: any) => {
				if (Array.isArray(product.attributeCombinations)) {
					const productCombinations: ProductCombinationAttribute[] = [];

					product.attributeCombinations.forEach((combination: any) => {
						if (Array.isArray(combination.combinationsMapping)) {
							const attributes = combination.combinationsMapping.map(
								(mapping: any) => `${mapping.attribute.attributeType.name}: ${mapping.attribute.attributeValue.value}`,
							);

							const label = attributes.join(' / ');

							productCombinations.push({
								combinationId: combination.id,
								label,
							});
						}
					});

					combinationMap.set(product.id, productCombinations);
				}
			});
			setCombinationAttribute(combinationMap);
		} catch (e) {
			if (e instanceof Error) {
				console.error(e.stack);
				setProductOptions([]);
			}
		}
	};

	const getRowKey = (row: any) =>
		String(row.id ?? row.influencerShipmentId ?? `${row.influencerId ?? ''}-${row.trackingNumber ?? 'none'}`);

	const columnInfosWithTask = [
		{
			field: 'checkbox',
			label: '',
			visible: true,
			width: ' 40',
			render: (value: any, field: string, row: any) => (
				<input
					type="checkbox"
					checked={selectedRowKeys.has(getRowKey(row))}
					onChange={(e) => {
						const influencerId = String(row.influencerId ?? '');
						const rowKey = getRowKey(row);
						const isNoTrackingRow = !row.trackingNumber;
						const noTrackingKeysWithSameInfluencer = items
							.filter((item) => String(item.influencerId ?? '') === influencerId && !item.trackingNumber)
							.map((item) => getRowKey(item));

						if (e.target.checked) {
							if (isNoTrackingRow) {
								setSelectedRowKeys(new Set(noTrackingKeysWithSameInfluencer));
							} else {
								setSelectedRowKeys(new Set([rowKey]));
							}
							setSelectedInfluencerId(influencerId);
							return;
						}

						if (isNoTrackingRow) {
							setSelectedRowKeys((prev) => {
								const next = new Set(prev);
								noTrackingKeysWithSameInfluencer.forEach((key) => next.delete(key));
								return next;
							});
						} else {
							setSelectedRowKeys((prev) => {
								const next = new Set(prev);
								next.delete(rowKey);
								return next;
							});
						}

						if (selectedInfluencerId === influencerId) {
							setSelectedInfluencerId('');
						}
					}}
				/>
			),
		},
		{
			field: 'task',
			label: '작업',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.INFLUENCER_EDITOR}/${row.influencerId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		...influencerListColumns,
	];

	const sentence = `인플루언서ID 와 추천 코드는 중복되지 않게 작성해주세요. 특정 인플루언서를 왼쪽의 체크박스로 선택한 다음 '인플루언서 주소 등록' 후 '인플루언서 협찬 상품 배송'이 가능합니다.`;

	const formattedSentence = sentence
		.split('.')
		.filter((s) => s.trim() !== '')
		.map((s, i) => (
			<React.Fragment key={i}>
				{s.trim()}.<br />
			</React.Fragment>
		));

	const searchAddress = async (zipCode: string) => {
		try {
			const query = new URLSearchParams({ zipCode }).toString();
			const res = await authClient.get(`/users/addresses/zip-code?${query}`);
			const results = res.data.data.items;
			setSuggestions(Array.isArray(results) ? results : [results]);
		} catch {
			setSuggestions([]);
			alert('주소를 찾을 수 없습니다.');
		}
	};

	const handleSuggestionClick = (item: { zipCode: string; state: string; city: string; street: string }) => {
		setAddressForm((prev) => ({
			...prev,
			zipCode: item.zipCode,
			state: item.state,
			city: item.city,
			street: item.street,
		}));
		setShowZipCodeModal(false);
		setSuggestions([]);
	};

	const enrollInfluencerAddress = async () => {
		if (!selectedInfluencerId) {
			toast.warning('인플루언서를 선택해주세요.');
			return;
		}
		try {
			const response = await authClient.post(`/influencers/address/${selectedInfluencerId}`, addressForm);

			if (response.status === HttpStatusCode.Created) {
				toast.success('인플루언서 주소가 성공적으로 등록되었습니다.');
				setRefreshKey(randomString());
				setInfluencerAddressModal(false);
				setAddressForm(INITIAL_ADDRESS_STATE);
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.response.data.message || '인플루언서 주소 등록에 실패했습니다. 모든 항목을 올바르게 입력했는지 확인해주세요.');
			}
		}
	};

	const openInfluencerSponsor = async () => {
		if (!selectedInfluencerId) {
			toast.warning('인플루언서를 선택해주세요.');
			return;
		}

		// 목록에서 주소 미등록이 확인된 경우 배송 모달 대신 주소 등록 모달을 먼저 연다.
		if (!influencerAddressRegistrationMap.get(selectedInfluencerId)) {
			toast.warning('인플루언서 주소를 먼저 등록해주세요.');
			setAddressEditMode(false);
			setAddressForm(INITIAL_ADDRESS_STATE);
			setInfluencerAddressModal(true);
			return;
		}

		try {
			const response = await authClient.get(`/influencers/address/${selectedInfluencerId}`);
			if (response?.status === HttpStatusCode.Ok) {
				const data = response?.data?.data;
				setForm({
					...form,
					phoneNumber: data.phoneNumber,
					shippingAddressZipCode: data.zipCode,
					shippingAddress: `${data.state} ${data.city} ${data.street}`,
					shippingAddressDetail: data.address,
					recipientName: data.name,
					recipientHuriName: data.huriName,
				});
				setSponsorshipItems([]);
				setSponsorshipItemDraft({ ...INITIAL_SPONSORSHIP_ITEM_DRAFT, quantity: '1' });
				setShipInfluencerSponsorProductModal(true);
				return;
			}

			toast.error('인플루언서 주소를 확인할 수 없습니다. 주소 등록 후 다시 시도해주세요.');
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e?.response?.data?.message ?? e.message);
				if (e.response?.status === HttpStatusCode.NotFound) {
					toast.warning('인플루언서 주소가 등록되어 있지 않습니다. 주소를 먼저 등록해주세요.');
					setAddressEditMode(false);
					setAddressForm(INITIAL_ADDRESS_STATE);
					setInfluencerAddressModal(true);
					return;
				}
			}
			toast.error('인플루언서 주소 조회에 실패했습니다.');
		}
	};

	const openInfluencerEditor = async () => {
		if (!selectedInfluencerId) {
			toast.warning('인플루언서를 선택해주세요.');
			return;
		}

		if (!influencerAddressRegistrationMap.get(selectedInfluencerId)) {
			toast.warning('인플루언서 주소를 먼저 등록해주세요.');
			return;
		}

		try {
			const response = await authClient.get(`/influencers/address/${selectedInfluencerId}`);
			if (response?.status === HttpStatusCode.Ok) {
				const data = response?.data?.data;
				setAddressForm({
					name: data.name,
					huriName: data.huriName,
					recipientEmail: data.recipientEmail,
					phoneNumber: data.phoneNumber,
					zipCode: data.zipCode,
					state: data.state,
					city: data.city,
					street: data.street,
					address: data.address,
				});
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e?.response?.data?.message ?? e.message);
			}
		} finally {
			setAddressEditMode(true);
			setInfluencerAddressModal(true);
		}
	};

	const editInfluencerAddress = async () => {
		if (!selectedInfluencerId) {
			toast.warning('인플루언서를 선택해주세요.');
			return;
		}

		try {
			const response = await authClient.patch(`/influencers/address/${selectedInfluencerId}`, addressForm);

			if (response.status === HttpStatusCode.Ok) {
				toast.success('인플루언서 주소가 성공적으로 수정되었습니다.');
				setRefreshKey(randomString());
				setInfluencerAddressModal(false);
				setAddressEditMode(false);
				setAddressForm(INITIAL_ADDRESS_STATE);
			}
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e?.response?.data?.message);
			}
		}
	};

	const openInfluencerCreator = () => {
		if (!selectedInfluencerId) {
			toast.warning('인플루언서를 선택해주세요.');
			return;
		}
		if (influencerAddressRegistrationMap.get(selectedInfluencerId)) {
			toast.warning('인플루언서 주소가 이미 등록되어 있습니다.');
			return;
		}
		setInfluencerAddressModal(true);
	};

	const closeSponsorShipModal = () => {
		setForm(INITIAL_FORM_STATE);
		setSponsorshipItemDraft(INITIAL_SPONSORSHIP_ITEM_DRAFT);
		setSponsorshipItems([]);
		setShipInfluencerSponsorProductModal(false);
		setSelectedProduct(null);
	};

	return (
		<Card>
			<div className="p-3">
				<PageTitle>인플루언서목록</PageTitle>
				<p className="text-sm text-gray-500 mb-4">{formattedSentence}</p>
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
					<Button onButtonClicked={() => openInfluencerCreator()}>인플루언서 주소 등록</Button>
					<Button onButtonClicked={() => openInfluencerSponsor()}>인플루언서 협찬 상품 배송</Button>
					<Button onButtonClicked={() => openInfluencerEditor()}>인플루언서 주소 수정</Button>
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
					isDeletable={false}
					windowSize={100}
				/>
			</div>
			{shipInfluencerSponsorProductModal && (
				<Modal
					title="인플루언서 협찬 상품 배송"
					onClose={() => closeSponsorShipModal()}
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
								value={form.recipientName}
								placeholder="인플루언서 이름(한자)"
								onChange={(value) => setForm({ ...form, recipientName: value })}
							/>
						</div>

						<div className="flex flex-col gap-1">
							<label className="text-sm font-medium text-gray-700">인플루언서 이름(후리가나)</label>
							<Input
								name="recipientName"
								value={form.recipientHuriName}
								placeholder="인플루언서 이름(후리가나)"
								onChange={(value) => setForm({ ...form, recipientHuriName: value })}
							/>
						</div>

						{/* 협찬 배송 상품 목록 */}
						<div className="flex flex-col gap-2">
							<label className="text-sm font-medium text-gray-700">배송 상품 목록 (최소 1개)</label>
							{sponsorshipItems.length === 0 ? (
								<p className="text-sm text-gray-500">아래에서 상품을 선택한 뒤 &quot;협찬상품 추가&quot;를 눌러 주세요.</p>
							) : (
								<div className="border rounded-lg overflow-hidden">
									<table className="w-full text-sm">
										<thead className="bg-gray-50 text-left">
											<tr>
												<th className="px-3 py-2 font-medium">상품</th>
												<th className="px-3 py-2 font-medium">옵션</th>
												<th className="px-3 py-2 font-medium w-16">수량</th>
												<th className="px-3 py-2 font-medium">직접입력</th>
												<th className="px-3 py-2 w-14" />
											</tr>
										</thead>
										<tbody>
											{sponsorshipItems.map((item, idx) => (
												<tr key={`${item.productId}-${item.combinationId}-${idx}`} className="border-t">
													<td className="px-3 py-2">{item.productName}</td>
													<td className="px-3 py-2">{item.optionLabel}</td>
													<td className="px-3 py-2">{item.quantity}</td>
													<td className="px-3 py-2 text-gray-600">{item.optionText ?? '—'}</td>
													<td className="px-3 py-2">
														<button
															type="button"
															onClick={() => removeSponsorshipItem(idx)}
															className="text-rose-600 hover:underline text-xs"
														>
															삭제
														</button>
													</td>
												</tr>
											))}
										</tbody>
									</table>
								</div>
							)}
						</div>

						{/* 상품 검색 · 협찬상품 추가 */}
						<div className="flex flex-col gap-1 border-t pt-4">
							<p className="text-sm font-medium text-gray-700">상품 추가</p>
							<div>
								<label className="text-sm font-medium text-gray-700">상품 검색</label>
								<input
									name="productName"
									value={productInputFilters?.productName}
									onChange={(e) => setProductInputFilters({ ...productInputFilters, productName: e.target.value })}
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
									onChange={(item) => {
										setSelectedProduct(item);
										setSponsorshipItemDraft((d) => ({ ...d, combinationId: null }));
									}}
								/>
							</div>
							{selectedProduct && combinationAttribute.get(selectedProduct.data.id) && (
								<div>
									<label className="text-sm font-medium text-gray-700">옵션 선택</label>
									<Select
										upperLabel={null}
										items={combinationAttribute.get(selectedProduct.data.id)!.map((attr) => ({
											name: attr.label,
											combId: attr.combinationId,
										}))}
										selectedItem={
											sponsorshipItemDraft.combinationId != null
												? combinationAttribute
														.get(selectedProduct.data.id)!
														.map((attr) => ({
															name: attr.label,
															combId: attr.combinationId,
														}))
														.find((item) => item.combId === sponsorshipItemDraft.combinationId) || null
												: null
										}
										onChange={(item: any) => {
											setSponsorshipItemDraft((d) => ({ ...d, combinationId: item.combId }));
										}}
									/>
								</div>
							)}
							<div>
								<label className="text-sm font-medium text-gray-700">옵션 직접입력</label>
								<input
									name="optionText"
									value={sponsorshipItemDraft.optionText}
									onChange={(e) => setSponsorshipItemDraft((d) => ({ ...d, optionText: e.target.value }))}
									placeholder="옵션 직접입력 텍스트"
									className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">수량</label>
								<input
									name="quantity"
									type="number"
									min={1}
									value={sponsorshipItemDraft.quantity}
									onChange={(e) => setSponsorshipItemDraft((d) => ({ ...d, quantity: e.target.value }))}
									placeholder="수량 입력"
									className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
								/>
							</div>
							<div>
								<button
									type="button"
									onClick={addSponsorshipItem}
									className="px-4 py-2 rounded-lg border border-blue-500 text-blue-600 font-medium hover:bg-blue-50 transition"
								>
									협찬상품 추가
								</button>
							</div>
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
								name="shippingAddressZipCode"
								value={form.shippingAddressZipCode}
								onChange={handleChange}
								placeholder="우편번호"
								className="w-full border rounded-lg px-3 py-2 focus:ring-2 focus:ring-blue-400 focus:outline-none"
							/>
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
						</div>

						{/* 버튼 */}
						<div className="flex justify-end gap-3 pt-4 border-t">
							<button
								onClick={() => closeSponsorShipModal()}
								className="px-4 py-2 rounded-lg border border-gray-300 hover:bg-gray-100 transition"
							>
								취소
							</button>
							<button
								onClick={handleSubmit}
								disabled={loading}
								className="px-4 py-2 rounded-lg bg-blue-500 text-white font-medium hover:bg-blue-600 disabled:opacity-50 transition"
							>
								{loading ? '저장 중...' : '등록'}
							</button>
						</div>
					</div>
				</Modal>
			)}

			{influencerAddressModal && (
				<Modal
					title={addressEditMode ? '인플루언서 주소 수정' : '인플루언서 주소 등록'}
					onClose={() => {
						setInfluencerAddressModal(false);
						if (addressEditMode) {
							setAddressEditMode(false);
							setAddressForm(INITIAL_ADDRESS_STATE);
						}
					}}
				>
					<div className="p-4">
						<div className="space-y-4">
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">이름(한자)</label>
								<Input
									name="name"
									value={addressForm.name}
									placeholder="이름(한자)"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, name: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">이름(후리가나)</label>
								<Input
									name="huriName"
									value={addressForm.huriName}
									placeholder="이름(후리가나)"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, huriName: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">수신자 이메일</label>
								<Input
									name="recipientEmail"
									value={addressForm.recipientEmail}
									placeholder="예) pineapple@39f.jp"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, recipientEmail: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">전화번호</label>
								<Input
									name="phoneNumber"
									value={addressForm.phoneNumber}
									placeholder="예) 01012345678"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, phoneNumber: value }))}
								/>
							</div>

							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">우편번호</label>
								<div className="flex gap-2">
									<Input
										name="zipCode"
										value={addressForm.zipCode}
										placeholder="우편번호"
										onChange={(value) => {
											setAddressForm((prev) => ({ ...prev, zipCode: value }));
											setZipCodeInput(value);
										}}
									/>
									<button
										type="button"
										onClick={() => {
											setShowZipCodeModal(true);
											setZipCodeInput(addressForm.zipCode);
											if (addressForm.zipCode) searchAddress(addressForm.zipCode);
										}}
										className="px-3 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm rounded-lg"
									>
										우편번호 검색
									</button>
								</div>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">주/도</label>
								<Input
									name="state"
									value={addressForm.state}
									placeholder="예) 北海道"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, state: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">도시</label>
								<Input
									name="city"
									value={addressForm.city}
									placeholder="예) 札幌市清田区"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, city: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">거리</label>
								<Input
									name="street"
									value={addressForm.street}
									placeholder="예) 真栄"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, street: value }))}
								/>
							</div>
							<div className="flex flex-col gap-1">
								<label className="text-sm font-medium text-gray-700">상세 주소</label>
								<Input
									name="address"
									value={addressForm.address}
									placeholder="예) 304号室"
									onChange={(value) => setAddressForm((prev) => ({ ...prev, address: value === '' ? null : value }))}
								/>
							</div>
						</div>
						<div className="flex justify-end gap-2 pt-4 border-t">
							<button
								onClick={() => (addressEditMode ? editInfluencerAddress() : enrollInfluencerAddress())}
								className="px-4 py-2 border rounded"
							>
								{addressEditMode ? '수정' : '등록'}
							</button>
						</div>
					</div>
				</Modal>
			)}

			{showZipCodeModal && (
				<Modal
					title="우편번호 검색"
					onClose={() => {
						setShowZipCodeModal(false);
						setSuggestions([]);
					}}
				>
					<div className="p-6 space-y-6">
						<div className="flex items-center gap-4">
							<label className="block text-sm font-medium text-gray-700 w-24">우편번호 :</label>
							<input
								type="text"
								placeholder="우편번호"
								className="flex-1 p-2 border rounded-md focus:ring-2 focus:ring-blue-300 focus:outline-none text-sm"
								value={zipCodeInput}
								onChange={(e) => {
									setZipCodeInput(e.target.value.replace(/[^0-9]/g, ''));
									if (e.target.value.length === 7) searchAddress(e.target.value);
								}}
								maxLength={7}
							/>
						</div>
						{suggestions.length > 0 && (
							<ul className="border border-gray-300 rounded-md divide-y">
								{suggestions.map((item, index) => (
									<li
										key={index}
										onClick={() => handleSuggestionClick(item)}
										className="p-3 cursor-pointer hover:bg-blue-50 hover:text-blue-700 transition font-medium text-sm"
									>
										<span className="font-medium">{item.zipCode}</span> - {item.state} {item.city} {item.street}
									</li>
								))}
							</ul>
						)}
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default InfluencerList;
