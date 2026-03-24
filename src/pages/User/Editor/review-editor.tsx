import React, {useEffect, useMemo, useState} from 'react';
import {useNavigate, useParams} from 'react-router-dom';
import Card from '../../../components/Card';
import SmartImg from '../../../common/SmartImg';
import {toast} from 'react-toastify';
import authClient from '../../../apis/auth';
import Input from '../../../components/Form/Input';
import Select, {SelectItem} from '../../../components/Form/Select';
import {SizeInfo} from '../../../share/enum/size-info.enum';
import {ReviewStatus} from '../../../share/enum/review-status';
import {VisibilityStatus} from '../../../share/enum/visibility-status.enum';
import {CustomDatePickerInput} from '../../../components/Form/Datepicker';
import DatePicker from 'react-datepicker';
import {IMAGE_MAX_SIZE} from 'constants/IMAGE_MAX_SIZE';
import {AxiosError, HttpStatusCode} from 'axios';
import {uploadOptimizedImages} from '../../../components/utils/fileUpload';
import {NORMAL_IMAGE_QUALITY, NORMAL_IMAGE_WIDTH} from '../../../constants/constant';
import {getImageUrl} from '../../../utils/image.util';

const sizeInfos: SelectItem[] = [
    {name: '작음', data: SizeInfo.SMALL},
    {name: '잘 맞음', data: SizeInfo.FIT},
    {name: '큼', data: SizeInfo.BIG},
];

const reviewStatusOptions: SelectItem[] = [
    {name: '정상', data: ReviewStatus.NORMAL},
    {name: '신고됨', data: ReviewStatus.REPORTED},
    {name: '블라인드 처리', data: ReviewStatus.BLIND},
    {name: '거절', data: ReviewStatus.REJECTED},
];

const reviewVisibilityOptions: SelectItem[] = [
    {name: '노출', data: VisibilityStatus.VISIBLE},
    {name: '숨김', data: VisibilityStatus.HIDDEN},
    {name: '예약', data: VisibilityStatus.RESERVED},
];

const ReviewEditor = () => {
    const {reviewId} = useParams();
    const navigate = useNavigate();

    const [product, setProduct] = useState<any>(null);
    const [selectedCombinationId, setSelectedCombinationId] = useState<number | null>(null);
    const [rating, setRating] = useState<number>(5);
    const [content, setContent] = useState<string>('');
    const [imageUrls, setImageUrls] = useState<string[]>([]);
    const [isVisible, setIsVisible] = useState(false);
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [isSearching, setIsSearching] = useState(false);
    const [reviewerName, setReviewerName] = useState<string>('');
    const [reviewerHeight, setReviewerHeight] = useState<string>('');
    const [reviewerWeight, setReviewerWeight] = useState<string>('');
    const [selectedSizeInfo, setSelectedSizeInfo] = useState<SelectItem>(null);
    const [reviewStatus, setReviewStatus] = useState<SelectItem>(null);
    const [reviewVisibilityStatus, setReviewVisibilityStatus] = useState<SelectItem>(null);
    const [reserveDate, setReserveDate] = useState<Date>(new Date());
    const [userId, setUserId] = useState<string>('');
    const [userInfo, setUserInfo] = useState<{ name: string; email: string } | null>(null);
    const [isLoadingUser, setIsLoadingUser] = useState(false);
    const [orderItemId, setOrderItemId] = useState<string>('');
    const [orderItemsForReview, setOrderItemsForReview] = useState<
        Array<{
            orderItemId: number;
            orderId: number;
            userId: string;
            quantity: number;
            createdAt: string;
            hasReview: boolean
        }>
    >([]);
    const [isLoadingOrderItems, setIsLoadingOrderItems] = useState(false);
    const [orderItemSearch, setOrderItemSearch] = useState('');
    const MAX_IMAGE_COUNT = 10;

    const filteredOrderItemsForReview = useMemo(() => {
        if (!orderItemSearch.trim()) return orderItemsForReview;
        const q = orderItemSearch.trim().toLowerCase();
        return orderItemsForReview.filter(
            (item) =>
                String(item.orderItemId).includes(q) || String(item.orderId).includes(q) || (item.userId && item.userId.toLowerCase().includes(q)),
        );
    }, [orderItemsForReview, orderItemSearch]);

    const fetchReview = async () => {
        try {
            const response = await authClient.get(`/reviews/${reviewId}`);
            const data = response.data.data;
            const statusCode = response.data.statusCode;

            if (statusCode === HttpStatusCode.Ok) {
                setReviewerName(data.reviewerName);
                setReviewerHeight(data.height);
                setReviewerWeight(data.weight);
                setContent(data.content);
                setRating(data.rating);
                setImageUrls(data.images?.map((i) => i.url) ?? []);
                setProduct(data.product);
                setSelectedCombinationId(data.combinationId);
                setSelectedSizeInfo(sizeInfos.find((sizeInfo) => sizeInfo.data === data.sizeInfo));
                setReviewStatus(reviewStatusOptions.find((option) => option.data === data.approvalStatus));
                setReviewVisibilityStatus(reviewVisibilityOptions.find((option) => option.data === data.visibilityStatus));
                setOrderItemId(data.orderItemId != null ? String(data.orderItemId) : '');
            }
        } catch (e) {
            if (e instanceof AxiosError) {
                console.error(e.stack);
                toast.error(e.response?.data?.data);
            }
        }
    };

    useEffect(() => {
        if (reviewId) {
            void fetchReview();
        }
    }, [reviewId]);

    const validateImageFile = (file: File): { isValid: boolean; error?: string } => {
        const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif', 'image/bmp', 'image/tiff', 'image/svg+xml'];
        const allowedExtensions = ['.jpg', '.jpeg', '.png', '.webp', '.gif', '.bmp', '.tiff', '.svg'];
        const fileExtension = file.name.toLowerCase().substring(file.name.lastIndexOf('.'));
        if (!allowedTypes.includes(file.type) && !allowedExtensions.includes(fileExtension)) {
            return {
                isValid: false,
                error: '이미지 파일만 업로드 가능합니다. (JPG, PNG, WEBP, GIF, BMP, TIFF, SVG)',
            };
        }
        const maxSize = IMAGE_MAX_SIZE;
        if (file.size > maxSize) {
            return {
                isValid: false,
                error: '이미지 사이즈는 5MB 이하까지 추가가 가능합니다',
            };
        }
        return {isValid: true};
    };

    const handleSearch = async (nextPage = 1) => {
        if (!query.trim()) {
            setResults([]);
            setHasMore(false);
            setPage(1);
            return;
        }
        try {
            setIsSearching(true);
            const ret = await authClient.get('/products/search', {
                params: {
                    page: nextPage,
                    limit: 10,
                    query,
                },
            });
            const data = ret?.data?.data;
            const items = data?.items || [];
            setResults((prev) => (nextPage === 1 ? items : [...prev, ...items]));
            setHasMore(Boolean(data?.hasMore));
            setPage(data?.page || nextPage);
        } catch (e) {
            console.error('[handleSearch] error', e);
            toast.error('상품 검색에 실패했습니다.');
        } finally {
            setIsSearching(false);
        }
    };

    const handleSelectProduct = (p: any) => {
        setProduct(p);
        const firstComb = p?.attributeCombinations?.[0];
        setSelectedCombinationId(firstComb ? firstComb.id : null);
        setOrderItemId('');
        setOrderItemsForReview([]);
    };

    const productIdForApi = product?.productId ?? product?.product_id;

    // 사용자 + 상품(·옵션)이 모두 정해졌을 때만 해당 사용자의 주문아이템 조회
    useEffect(() => {
        const uid = userId.trim();
        if (!(uid && productIdForApi != null && productIdForApi !== '')) {
            setOrderItemsForReview([]);
            setOrderItemId('');
            return;
        }
        let cancelled = false;
        (async () => {
            setIsLoadingOrderItems(true);
            try {
                const params: { productId: number; combinationId?: number; userId: string } = {
                    productId: Number(productIdForApi),
                    userId: uid,
                };
                if (selectedCombinationId != null) params.combinationId = selectedCombinationId;
                const res = await authClient.get('/reviews/order-items', {params});
                if (cancelled) return;
                const data = res?.data?.data ?? res?.data ?? [];
                setOrderItemsForReview(Array.isArray(data) ? data : []);
                setOrderItemSearch('');
            } catch (e) {
                if (!cancelled) {
                    console.error('[fetchOrderItemsForReview]', e);
                    setOrderItemsForReview([]);
                }
            } finally {
                if (!cancelled) setIsLoadingOrderItems(false);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [userId, productIdForApi, selectedCombinationId]);

    const optionDisplay = (comb: any) => {
        // 조합의 옵션명을 사람이 읽기 좋게 구성 (가능한 필드 기준)
        const attrs = comb?.combinationsMapping?.map((m: any) => {
            const type = m?.attribute?.attributeType?.name || '';
            const val = m?.attribute?.attributeValue?.value || '';
            return `${type}: ${val}`;
        });
        return (attrs || []).join(' / ') || `조합 #${comb?.id}`;
    };

    const selectedProductInfo = useMemo(() => {
        if (!product) return '';
        const name = product?.name || '';
        const pid = product?.productId ?? product?.product_id ?? '';
        return `${name}${pid ? ` (ProductId: ${pid})` : ''}`;
    }, [product]);

    const handleUserIdChange = async (value: string) => {
        setUserId(value);
        if (!value.trim()) {
            setUserInfo(null);
            setOrderItemsForReview([]);
            setOrderItemId('');
            return;
        }
        try {
            setIsLoadingUser(true);
            const ret = await authClient.get(`/users/${value}`);
            const userData = ret.data.data;
            setUserInfo({
                name: userData.name,
                email: userData.email,
            });
            // userId에서 찾은 name 값을 reviewerName에 자동 설정
            setReviewerName(userData.name);
        } catch (error: any) {
            setUserInfo(null);
            if (error.response?.status !== 404) {
                toast.error('사용자 정보 조회에 실패했습니다.');
            }
        } finally {
            setIsLoadingUser(false);
        }
    };

    const handleSubmit = async () => {
        if (!content.trim()) {
            toast.error('리뷰 내용을 입력해주세요.');
            return;
        }
        if (!product?.productId && !product?.product_id) {
            toast.error('상품을 선택해주세요.');
            return;
        }
        // 백엔드가 productId, combinationId, orderItemId(옵션,없으면 admin review) 등을 기대
        const parsedOrderItemId = orderItemId.trim() ? Number(orderItemId) : undefined;
        if (orderItemId.trim() && (Number.isNaN(parsedOrderItemId) || parsedOrderItemId! <= 0)) {
            toast.error('주문 상세 ID는 1 이상의 숫자만 입력할 수 있습니다.');
            return;
        }
        const reviewData = {
            productId: product.productId ?? product.product_id,
            combinationId: selectedCombinationId ?? undefined,
            orderItemId: parsedOrderItemId,
            rating,
            content,
            images: imageUrls,
            reviewerName,
            userId: userId.trim() || undefined,
            userBodyInfoRequest: {height: Number(reviewerHeight), weight: Number(reviewerWeight)},
            sizeInfo: selectedSizeInfo?.data,
            visibilityStatus: reviewVisibilityStatus?.data,
            approvalStatus: reviewStatus?.data,
            createdAt: reserveDate,
        };

        try {
            reviewId ? await authClient.patch(`/reviews/${reviewId}`, reviewData) : await authClient.post('/reviews', reviewData);
            toast.success('리뷰가 성공적으로 제출되었습니다.');
        } catch (error: any) {
            console.error('리뷰 제출에 실패했습니다.', error);
            toast.error('리뷰 제출에 실패했습니다. ' + (error.response?.data?.message || ''));
        } finally {
            navigate('/user/review/management');
        }
    };

    const handleContentChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        const input = e.target.value;
        if (input.length <= 300) {
            setContent(input);
        } else {
            setContent(input.slice(0, 300));
        }
    };

    const handleImageUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
        const files = event.target.files;
        if (!files) return;

        const fileArray = Array.from(files);

        const remainingSlots = MAX_IMAGE_COUNT - imageUrls.length;
        if (remainingSlots <= 0) {
            toast.error('최대 10장까지 업로드 가능합니다.');
            event.target.value = '';
            return;
        }

        const filesToUpload = fileArray.slice(0, remainingSlots);

        const newImageUrls = await uploadOptimizedImages(filesToUpload, NORMAL_IMAGE_WIDTH, NORMAL_IMAGE_QUALITY, 'review');
        setImageUrls((prev) => [...prev, ...newImageUrls]);
        event.target.value = '';
    };

    const onDataChanged = (value: string | null) => setReserveDate(value ? new Date(value) : new Date());

    return (
        <Card>
            <div className="hidden md:block">
                <div className="mx-auto max-w-2xl px-4 py-8 sm:px-6 lg:px-8">
                    <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-gray-900 mb-6">{reviewId ? '리뷰 수정' : '리뷰 작성'}</h1>
                    <div className="space-y-6">
                        {/* 사용자 정보: 상품 검색보다 먼저 두어, 사용자+상품 선택 시 해당 사용자 주문만 조회되도록 함 */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <label className="block text-sm font-semibold text-gray-900 mb-3">사용자 정보 (옵션)</label>
                            <p className="text-sm text-gray-500 mb-2">
                                사용자를 먼저 선택한 뒤 상품을 고르면, 해당 사용자의 주문만 주문 아이템 목록에 표시됩니다.
                            </p>
                            <div className="space-y-3">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">사용자 ID</label>
                                    <input
                                        value={userId}
                                        onChange={(e) => handleUserIdChange(e.target.value)}
                                        onBlur={(e) => handleUserIdChange(e.target.value)}
                                        className="w-full border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                        placeholder="사용자 ID를 입력하세요 (예: USER_123)"
                                    />
                                    {isLoadingUser && <p className="text-sm text-gray-500 mt-1">사용자 정보 조회 중...</p>}
                                </div>
                                {userInfo && (
                                    <div className="bg-gray-50 p-3 rounded-lg">
                                        <p className="text-sm text-gray-700">
                                            <strong>고객명:</strong> {userInfo.name}
                                        </p>
                                        <p className="text-sm text-gray-700">
                                            <strong>고객이메일:</strong> {userInfo.email}
                                        </p>
                                    </div>
                                )}
                                {userId && !userInfo && !isLoadingUser && (
                                    <p className="text-sm text-yellow-600">사용자를 찾을 수 없습니다. 사용자 ID를 확인해주세요.</p>
                                )}
                            </div>
                        </div>

                        {/* 상품 검색 및 선택 */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <label className="block text-sm font-semibold text-gray-900 mb-3">상품 검색</label>
                            <div className="flex gap-2">
                                <input
                                    value={query}
                                    onChange={(e) => setQuery(e.target.value)}
                                    onKeyDown={(e) => {
                                        if (e.key === 'Enter') handleSearch(1);
                                    }}
                                    className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                    placeholder="상품명 또는 상품ID로 검색"
                                />
                                <button
                                    onClick={() => handleSearch(1)}
                                    className="px-4 py-2 bg-gray-800 text-white rounded-lg hover:bg-gray-700"
                                    disabled={isSearching}
                                >
                                    {isSearching ? '검색 중...' : '검색'}
                                </button>
                            </div>

                            {/* 검색 결과 */}
                            {results.length > 0 && (
                                <div className="mt-4 border rounded-lg max-h-72 overflow-auto divide-y">
                                    {results.map((p) => {
                                        const name = p?.name || '';
                                        const pid = p?.productId ?? p?.product_id;
                                        const img = p?.mainImage ?? p?.images?.[0]?.url;
                                        return (
                                            <button
                                                key={`${pid}-${p?.id}`}
                                                onClick={() => handleSelectProduct(p)}
                                                className={`w-full flex items-center gap-3 p-3 text-left hover:bg-gray-50 ${
                                                    product?.productId === pid || product?.product_id === pid ? 'bg-rose-50' : ''
                                                }`}
                                            >
                                                <div
                                                    className="w-12 h-12 bg-gray-100 rounded overflow-hidden flex items-center justify-center">
                                                    {img ? (
                                                        <img
                                                            src={getImageUrl(img)}
                                                            alt={name}
                                                            className="w-full h-full object-cover"
                                                        />
                                                    ) : (
                                                        <span className="text-xs text-gray-400">IMG</span>
                                                    )}
                                                </div>
                                                <div className="flex-1">
                                                    <div className="font-medium">{name}</div>
                                                    <div className="text-xs text-gray-500">ProductId: {pid}</div>
                                                </div>
                                            </button>
                                        );
                                    })}
                                    {hasMore && (
                                        <div className="p-2">
                                            <button
                                                onClick={() => handleSearch(page + 1)}
                                                className="w-full py-2 border rounded-lg hover:bg-gray-50"
                                                disabled={isSearching}
                                            >
                                                더 보기
                                            </button>
                                        </div>
                                    )}
                                </div>
                            )}

                            {/* 선택된 상품 및 옵션(조합) */}
                            {product && (
                                <div className="mt-4">
                                    <div className="text-sm text-gray-700 mb-2">선택된 상품: {selectedProductInfo}</div>
                                    {Array.isArray(product?.attributeCombinations) && product.attributeCombinations.length > 0 ? (
                                        <div className="flex flex-wrap gap-2">
                                            {product.attributeCombinations.map((comb: any) => (
                                                <button
                                                    key={comb.id}
                                                    onClick={() => {
                                                        setSelectedCombinationId(comb.id);
                                                        setOrderItemId('');
                                                    }}
                                                    className={`px-3 py-2 rounded border text-sm ${
                                                        selectedCombinationId === comb.id
                                                            ? 'bg-rose-500 text-white border-rose-500'
                                                            : 'bg-white hover:bg-gray-50'
                                                    }`}
                                                    title={optionDisplay(comb)}
                                                >
                                                    {optionDisplay(comb)}
                                                </button>
                                            ))}
                                        </div>
                                    ) : (
                                        <div className="text-sm text-gray-500">선택 가능한 옵션이 없는 상품입니다.</div>
                                    )}
                                </div>
                            )}
                        </div>

                        <div className="space-y-6">
                            {product && (
                                <div className="bg-white p-6 rounded-lg shadow-md border">
                                    <label className="block text-sm font-semibold text-gray-900 mb-3">주문 아이템 연결
                                        (옵션)</label>
                                    <p className="text-sm text-gray-500 mb-2">
                                        위에서 선택한 사용자 + 이 상품·옵션에 해당하는 주문만 표시됩니다. 그중 하나를 고르면 리뷰와 연결됩니다.
                                        연결하지 않으려면 &quot;연결 안 함&quot;을 선택하세요.
                                    </p>
                                    {isLoadingOrderItems ? (
                                        <p className="text-sm text-gray-500 py-2">주문 아이템 목록 조회 중...</p>
                                    ) : (
                                        <div className="space-y-2">
                                            <button
                                                type="button"
                                                onClick={() => setOrderItemId('')}
                                                className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm shrink-0 ${!orderItemId ? 'bg-rose-50 border-rose-400 text-rose-800' : 'bg-gray-50 border-gray-200 hover:bg-gray-100'}`}
                                            >
                                                연결 안 함
                                            </button>
                                            {orderItemsForReview.length > 0 && (
                                                <>
                                                    {orderItemsForReview.length > 8 && (
                                                        <div className="sticky top-0 z-10 bg-white py-1 -mx-1">
                                                            <input
                                                                type="text"
                                                                value={orderItemSearch}
                                                                onChange={(e) => setOrderItemSearch(e.target.value)}
                                                                placeholder="주문상세# · 주문# · 사용자ID로 검색"
                                                                className="w-full border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                                            />
                                                            <p className="text-xs text-gray-500 mt-1">
                                                                총 {orderItemsForReview.length}건
                                                                {orderItemSearch.trim() && ` · 필터 후 ${filteredOrderItemsForReview.length}건`}
                                                            </p>
                                                        </div>
                                                    )}
                                                    <div
                                                        className="space-y-1.5 overflow-y-auto overscroll-contain pr-1"
                                                        style={{maxHeight: 'min(320px, 50vh)'}}
                                                    >
                                                        {filteredOrderItemsForReview.map((item) => (
                                                            <button
                                                                key={item.orderItemId}
                                                                type="button"
                                                                onClick={() => setOrderItemId(String(item.orderItemId))}
                                                                className={`w-full text-left px-4 py-2.5 rounded-lg border text-sm flex justify-between items-center shrink-0 ${
                                                                    orderItemId === String(item.orderItemId)
                                                                        ? 'bg-rose-50 border-rose-400 text-rose-800'
                                                                        : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                                                                } ${item.hasReview ? 'opacity-75' : ''}`}
                                                            >
																<span className="truncate">
																	주문상세 #{item.orderItemId} · 주문 #{item.orderId} · {item.userId} · 수량{' '}
                                                                    {item.quantity}
                                                                    {item.hasReview && ' · 이미 리뷰 있음'}
																</span>
                                                            </button>
                                                        ))}
                                                        {orderItemSearch.trim() && filteredOrderItemsForReview.length === 0 && (
                                                            <p className="text-sm text-gray-500 py-3 text-center">검색 결과가
                                                                없습니다.</p>
                                                        )}
                                                    </div>
                                                </>
                                            )}
                                            {!isLoadingOrderItems && orderItemsForReview.length === 0 && (
                                                <p className="text-sm text-gray-500 py-2">
                                                    {userId.trim()
                                                        ? '이 사용자·상품·옵션에 해당하는 주문 아이템이 없습니다.'
                                                        : '사용자와 상품을 모두 선택하면 해당 사용자의 주문 아이템만 조회됩니다.'}
                                                </p>
                                            )}
                                        </div>
                                    )}
                                </div>
                            )}
                            <div className="bg-white p-6 rounded-lg shadow-md border">
                                <label className="block text-sm font-semibold text-gray-900 mb-3">리뷰어 이름 입력(옵션)</label>
                                <div className="flex gap-2">
                                    <input
                                        value={reviewerName}
                                        onChange={(e) => setReviewerName(e.target.value)}
                                        className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                        placeholder="緋村 剣心"
                                    />
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <Select
                                        upperLabel={'리뷰 승인 상태'}
                                        items={reviewStatusOptions}
                                        selectedItem={reviewStatus}
                                        onChange={(item) => setReviewStatus(item)}
                                    />
                                </div>
                                <div className="flex gap-2 mt-3">
                                    <Select
                                        upperLabel={'리뷰 노출 상태'}
                                        items={reviewVisibilityOptions}
                                        selectedItem={reviewVisibilityStatus}
                                        onChange={(item) => setReviewVisibilityStatus(item)}
                                    />
                                </div>
                                <div className="flex gap-2 mt-3">
                                    {reviewVisibilityStatus?.data === VisibilityStatus.RESERVED && (
                                        <DatePicker
                                            selected={reserveDate}
                                            onChange={(date: Date) => onDataChanged(date.toISOString())}
                                            showTimeSelect
                                            timeIntervals={5}
                                            timeFormat="HH:mm"
                                            dateFormat="yyyy-MM-dd HH:mm:ss"
                                            customInput={<CustomDatePickerInput/>}
                                        />
                                    )}
                                </div>
                            </div>

                            <div className="bg-white p-6 rounded-lg shadow-md border">
                                <label className="block text-sm font-semibold text-gray-900 mb-3">리뷰어 키, 몸무게, 사이즈 정보
                                    입력(옵션)</label>
                                <div className="flex gap-2">
                                    <Input
                                        label={'키'}
                                        value={reviewerHeight}
                                        onChange={(value) => setReviewerHeight(value)}
                                        className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                        placeholder="ex) 180"
                                    />
                                    <Input
                                        label={'몸무게'}
                                        value={reviewerWeight}
                                        onChange={(value) => setReviewerWeight(value)}
                                        className="flex-1 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400"
                                        placeholder="ex) 80"
                                    />
                                </div>
                                <div className="mt-3">
                                    <Select
                                        upperLabel={'사이즈 정보'}
                                        items={sizeInfos}
                                        selectedItem={selectedSizeInfo}
                                        onChange={(item) => setSelectedSizeInfo(item)}
                                    ></Select>
                                </div>
                            </div>
                        </div>

                        {/* 별점 선택 */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <label className="block text-sm font-semibold text-gray-900 mb-3">별점 선택</label>
                            <div className="flex space-x-2">
                                {[1, 2, 3, 4, 5].map((num) => (
                                    <button
                                        key={num}
                                        onClick={() => setRating(num)}
                                        className={`w-10 h-10 flex items-center justify-center rounded-full transition-all focus:outline-none focus:ring-2 focus:ring-yellow-300 ${
                                            rating >= num ? 'bg-yellow-400 text-white shadow-md' : 'bg-gray-200 text-gray-600 hover:bg-gray-300'
                                        }`}
                                    >
                                        ⭐
                                    </button>
                                ))}
                            </div>
                        </div>

                        {/* 리뷰 내용 입력 */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <label className="block text-sm font-semibold text-gray-900 mb-3">리뷰 내용 입력</label>
                            <textarea
                                value={content}
                                onChange={handleContentChange}
                                className="w-full h-32 border border-gray-300 rounded-lg p-3 focus:outline-none focus:ring-2 focus:ring-rose-300 focus:border-rose-400 resize-none"
                                placeholder={'리뷰 내용을 입력해주세요.'}
                            />
                            <p className="text-sm text-gray-500 mt-1 text-right">{content.length} / 300</p>
                        </div>

                        {/* 이미지 업로드 */}
                        <div className="bg-white p-6 rounded-lg shadow-md border">
                            <label className="block text-sm font-semibold text-gray-900 mb-3">이미지 업로드</label>

                            <div className="flex flex-wrap items-center gap-3">
                                <label
                                    htmlFor="image-upload"
                                    className="w-20 h-20 border-2 border-dashed border-rose-400 rounded-lg flex items-center justify-center cursor-pointer hover:bg-rose-50 transition-all focus:outline-none focus:ring-2 focus:ring-rose-300"
                                >
                                    <div className="text-center">
                                        <div className="text-2xl text-rose-400 mb-1">+</div>
                                        <div className="text-xs text-rose-400">사진 추가</div>
                                    </div>
                                </label>
                                <input
                                    id="image-upload"
                                    type="file"
                                    accept="image/*"
                                    multiple
                                    onChange={handleImageUpload}
                                    className="hidden"
                                />

                                {imageUrls.map((url, index) => (
                                    <div
                                        key={index}
                                        className="relative"
                                    >
                                        <SmartImg
                                            src={getImageUrl(url)}
                                            alt={`리뷰 이미지 ${index + 1}`}
                                            className="w-20 h-20 object-cover rounded-lg"
                                            size="small"
                                        />
                                        <button
                                            onClick={() => setImageUrls((prev) => prev.filter((_, i) => i !== index))}
                                            className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full text-sm flex items-center justify-center hover:bg-red-600 transition-colors focus:outline-none focus:ring-2 focus:ring-red-300"
                                        >
                                            ×
                                        </button>
                                    </div>
                                ))}
                            </div>
                            <div className="mb-3 p-2">
                                <p className="text-sm text-rose-700 leading-relaxed">
                                    <strong>업로드 조건</strong>
                                    <br/>• 이미지 파일만 가능 (JPG, PNG, WEBP 등)
                                    <br/>• 파일 크기 5MB 이하
                                    <br/>• 이미지 최대 10장 이하
                                </p>
                            </div>
                        </div>

                        {/* 제출 버튼 */}
                        <div className="pt-4">
                            <button
                                onClick={handleSubmit}
                                className="w-full bg-rose-400 hover:bg-rose-500 text-white py-3 px-6 rounded-lg transition-all focus:outline-none focus:ring-2 focus:ring-rose-300 font-medium text-lg shadow-md hover:shadow-lg"
                            >
                                {reviewVisibilityStatus?.data === VisibilityStatus.RESERVED ? '리뷰 예약' : '리뷰 제출'}
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </Card>
    );
};

export default ReviewEditor;
