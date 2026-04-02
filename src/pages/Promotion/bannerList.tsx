import authClient from 'apis/auth';
import { URI } from 'common/path';
import Card from 'components/Card';
import IconButton from 'components/Form/Button/Icon';
import PagingTable from 'components/Table/Paging';
import { voidPagingTableData } from 'components/Table/Paging/helper';
import PageTitle from 'components/Title/Page';
import _ from 'lodash';
import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import { columns } from './bannerConfig';
import Modal from 'components/Modal';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import BannerCreateModal from './BannerCreateModal';

const BannerListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [deleteBannerPrompt, setDeleteBannerPrompt] = useState(false);
	const [inputValue, setInputValue] = useState('');
	const [deleteTarget, setDeleteTarget] = useState<any>(null);
	const [isSortMode, setIsSortMode] = useState(false);
	const [isSavingSortOrder, setIsSavingSortOrder] = useState(false);
	const [isSortLoading, setIsSortLoading] = useState(false);
	const [sortBanners, setSortBanners] = useState<any[]>([]);
	const [showCreateBanner, setShowCreateBanner] = useState(false);
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = {
				page,
				limit,
			};
			const ret = await authClient.get(`/banners`, { params });
			console.log('[fetchData] ret', ret);
			console.log('[fetchData] ret', ret);
			return {
				items: ret.data.data.items,
				page: ret.data.data.page || page || 1,
				total: ret.data.data.total,
			};
		} catch (e) {
			console.error('[fetchData] error', e);
			console.error('[fetchData] error', e);
			return voidPagingTableData;
		}
	};

	const fetchSortData = async () => {
		setIsSortLoading(true);
		try {
			const ret = await authClient.get('/banners', {
				params: { page: 1, limit: 1000 },
			});
			const items = ret?.data?.data?.items || [];
			const normalized = [...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0));
			setSortBanners(normalized);
		} catch (e) {
			console.error('[fetchSortData] error', e);
			toast.error('배너 정렬 데이터를 불러오지 못했습니다');
		} finally {
			setIsSortLoading(false);
		}
	};

	useEffect(() => {
		if (isSortMode) {
			void fetchSortData();
		}
	}, [isSortMode]);

	const sortedPreviewList = useMemo(() => {
		return sortBanners.map((banner, idx) => ({
			...banner,
			displayOrder: idx + 1,
		}));
	}, [sortBanners]);

	const moveBanner = (fromIndex: number, toIndex: number) => {
		if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= sortBanners.length) return;
		setSortBanners((prev) => {
			const next = [...prev];
			const [moved] = next.splice(fromIndex, 1);
			next.splice(toIndex, 0, moved);
			return next;
		});
	};

	const handleDragEnd = (result) => {
		if (!result.destination) return;
		moveBanner(result.source.index, result.destination.index);
	};

	const saveSortOrder = async () => {
		if (sortBanners.length === 0) {
			toast.info('정렬할 배너가 없습니다');
			return;
		}
		setIsSavingSortOrder(true);
		try {
			await authClient.put('/banners/sort', {
				banners: sortBanners.map((banner, idx) => ({
					bannerId: banner.bannerId,
					displayOrder: idx + 1,
				})),
			});
			toast.success('배너 순서가 저장되었습니다');
			setIsSortMode(false);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[saveSortOrder] error', e);
			toast.error('배너 순서 저장에 실패했습니다');
		} finally {
			setIsSavingSortOrder(false);
		}
	};

	const cancelSortMode = () => {
		setIsSortMode(false);
		setSortBanners([]);
	};

	const onDelete = async (data) => {
		setDeleteBannerPrompt(true);
		setDeleteTarget(data);
		return false;
	};

	const deleteBanner = async () => {
		if (inputValue !== '삭제합니다') {
			alert('정확히 "삭제합니다"를 입력해야 삭제할 수 있습니다.');
			return;
		}
		try {
			if (!deleteTarget) return;
			await authClient.delete(`/banners/${deleteTarget.bannerId}`);
			toast.success('배너가 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			console.error('[onDelete] error', e);
			toast.error('배너 삭제에 실패했습니다');
		} finally {
			setDeleteBannerPrompt(false);
			setInputValue('');
			setDeleteTarget(null);
		}
	};

	const handleCancel = () => {
		setDeleteBannerPrompt(false);
		setInputValue('');
	};

	const columnInfosWithTask = [
		{
			field: 'task',
			label: '작업',
			field: 'task',
			label: '작업',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.BANNER_EDITOR}/${row.bannerId}`);
					}}
				>
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: 'translationTask',
			label: '번역',
			field: 'translationTask',
			label: '번역',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.BANNER_TRANSLATION_EDITOR}/${row.bannerId}`);
					}}
				>
					}}
				>
					<div className="text-xs">번역</div>
				</IconButton>
			),
		},
		...columns?.map((info) => {
			return info;
		}),
	];

	return (
		<Card>
			<div className="p-3">
				<div className="mb-3 flex items-center justify-between">
					<PageTitle>배너목록</PageTitle>
					<div className="flex items-center gap-2">
						{!isSortMode && (
							<button
								type="button"
								className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
								onClick={() => setShowCreateBanner(true)}
							>
								배너 등록
							</button>
						)}
						{isSortMode ? (
							<>
								<button
									className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
									onClick={cancelSortMode}
									disabled={isSavingSortOrder}
								>
									취소
								</button>
								<button
									className="rounded bg-[#FB7185] px-3 py-1 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
									onClick={saveSortOrder}
									disabled={isSavingSortOrder || isSortLoading}
								>
									{isSavingSortOrder ? '저장 중...' : '순서 저장'}
								</button>
							</>
						) : (
							<button
								className="rounded bg-[#FB7185] px-3 py-1 text-sm text-[#FFFFFF] hover:bg-[#FB7185]"
								onClick={() => setIsSortMode(true)}
							>
								정렬 모드
							</button>
						)}
					</div>
				</div>
				{isSortMode ? (
					<div className="rounded border border-gray-200 bg-gray-50 p-3">
						<div className="mb-2 text-xs text-gray-500">드래그 또는 올리기/내리기 버튼으로 순서를 변경한 뒤 저장해주세요.</div>
						{isSortLoading ? (
							<div className="py-8 text-center text-sm text-gray-500">배너를 불러오는 중...</div>
						) : sortedPreviewList.length === 0 ? (
							<div className="py-8 text-center text-sm text-gray-500">정렬할 배너가 없습니다.</div>
						) : (
							<DragDropContext onDragEnd={handleDragEnd}>
								<Droppable droppableId="banner-sort-list">
									{(provided) => (
										<div
											ref={provided.innerRef}
											{...provided.droppableProps}
											className="space-y-2"
										>
											{sortedPreviewList.map((banner, index) => (
												<Draggable
													key={String(banner.bannerId)}
													draggableId={String(banner.bannerId)}
													index={index}
												>
													{(dragProvided, snapshot) => (
														<div
															ref={dragProvided.innerRef}
															{...dragProvided.draggableProps}
															className={`flex items-center justify-between rounded border bg-white p-3 ${
																snapshot.isDragging ? 'shadow-md' : ''
															}`}
														>
															<div className="flex min-w-0 items-center gap-3">
																<div
																	{...dragProvided.dragHandleProps}
																	className="cursor-grab select-none rounded border border-dashed border-gray-300 px-2 py-1 text-xs text-gray-500 active:cursor-grabbing"
																>
																	드래그
																</div>
																<div className="text-sm font-semibold text-gray-700">#{banner.displayOrder}</div>
																<div className="min-w-0 truncate text-sm text-gray-900">
																	[{banner.bannerId}] {banner.title}
																</div>
															</div>
															<div className="flex items-center gap-1">
																<button
																	className="rounded border px-2 py-1 text-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
																	onClick={() => moveBanner(index, index - 1)}
																	disabled={index === 0}
																>
																	올리기
																</button>
																<button
																	className="rounded border px-2 py-1 text-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
																	onClick={() => moveBanner(index, index + 1)}
																	disabled={index === sortedPreviewList.length - 1}
																>
																	내리기
																</button>
															</div>
														</div>
													)}
												</Draggable>
											))}
											{provided.placeholder}
										</div>
									)}
								</Droppable>
							</DragDropContext>
						)}
					</div>
				) : (
					<PagingTable
						refreshKey={refreshKey}
						fetchData={fetchData}
						columns={columnInfosWithTask}
						isCrudable={true}
						isCreatable={false}
						isEditable={false}
						// onEdit={onEdit}
						onDelete={onDelete}
					/>
				)}
			</div>
			<BannerCreateModal
				open={showCreateBanner}
				onClose={() => setShowCreateBanner(false)}
				onCreated={() => setRefreshKey(_.uniqueId())}
			/>
			{deleteBannerPrompt && (
				<Modal
					title="삭제 확인"
					onClose={() => setDeleteBannerPrompt(false)}
				>
					<div className="p-4 space-y-4">
						<p className="mb-4">삭제 시 데이터 복원이 불가능합니다. 삭제를 진행하려면 "삭제합니다"라고 입력해주세요.</p>
						<input
							type="text"
							value={inputValue}
							placeholder="삭제합니다"
							onChange={(e) => setInputValue(e.target.value)}
							className="w-full border p-2 mb-4 rounded"
						/>
						<div className="flex justify-end gap-2">
							<button
								onClick={handleCancel}
								className="px-4 py-2 border rounded"
							>
								취소
							</button>
							<button
								onClick={deleteBanner}
								className="px-4 py-2 bg-red-500 text-white rounded"
							>
								삭제
							</button>
						</div>
					</div>
				</Modal>
			)}
		</Card>
	);
};

export default BannerListPage;
