import React, { useState } from 'react';
import Card from '../../components/Card';
import PageTitle from '../../components/Title/Page';
import PagingTable from '../../components/Table/Paging';
import authClient from '../../apis/axios/auth';
import { voidPagingTableData } from '../../components/Table/Paging/helper';
import { AxiosError } from 'axios';
import _ from 'lodash';
import { useNavigate } from 'react-router-dom';
import { URI } from '../../common/path';
import { popUpBannerColumns } from './bannerConfig';
import Button from '../../components/Form/Button';
import IconButton from '../../components/Form/Button/Icon';
import { toast } from 'react-toastify';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';

const PopUpBannerListPage = () => {
	const [refreshKey, setRefreshKey] = useState(_.uniqueId());
	const [isSortMode, setIsSortMode] = useState(false);
	const [isSortLoading, setIsSortLoading] = useState(false);
	const [isSavingSortOrder, setIsSavingSortOrder] = useState(false);
	const [sortItems, setSortItems] = useState<any[]>([]);
	const navigate = useNavigate();

	const fetchData = async (page: number = 1, limit: number) => {
		try {
			const params = { page, limit };
			const response = await authClient.get('/pop-up-banners', { params });
			const data = response.data.data;
			return {
				items: data.items,
				page: data.page || page,
				total: data.total,
			};
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
			}
			return voidPagingTableData;
		}
	};

	const columnInfosWithTask = [
		{
			field: 'edit',
			label: '수정',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={() => {
						navigate(`${URI.POP_UP_BANNER_EDITOR}/${row.popUpBannerId}`);
					}}
				>
					<div className="text-xs">수정</div>
				</IconButton>
			),
		},
		{
			field: 'delete',
			label: '삭제',
			visible: true,
			render: (value, field, row) => (
				<IconButton
					paddingClassName="px-2 py-1"
					onButtonClicked={async () => {
						await onDelete(Number(row.popUpBannerId));
					}}
				>
					<div className="text-xs">삭제</div>
				</IconButton>
			),
		},
		...popUpBannerColumns,
	];

	const onDelete = async (popUpBannerId: number) => {
		try {
			await authClient.delete(`pop-up-banners/${popUpBannerId}`);
			toast.success('팝업 배너가 성공적으로 삭제되었습니다');
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.message);
			}
		}
	};

	const fetchSortData = async () => {
		setIsSortLoading(true);
		try {
			const response = await authClient.get('/pop-up-banners', { params: { page: 1, limit: 1000 } });
			const data = response.data.data;
			const items = data?.items || [];
			setSortItems([...items].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0)));
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.message);
			}
		} finally {
			setIsSortLoading(false);
		}
	};

	const moveItem = (fromIndex: number, toIndex: number) => {
		if (fromIndex === toIndex || fromIndex < 0 || toIndex < 0 || toIndex >= sortItems.length) return;
		setSortItems((prev) => {
			const next = [...prev];
			const [moved] = next.splice(fromIndex, 1);
			next.splice(toIndex, 0, moved);
			return next;
		});
	};

	const onDragEnd = (result) => {
		if (!result.destination) return;
		moveItem(result.source.index, result.destination.index);
	};

	const onSaveSortOrder = async () => {
		if (sortItems.length === 0) return;
		setIsSavingSortOrder(true);
		try {
			await authClient.patch('/pop-up-banners/display-order', {
				popUpBanners: sortItems.map((item, idx) => ({
					popUpBannerId: item.popUpBannerId,
					displayOrder: idx + 1,
				})),
			});
			toast.success('팝업 배너 노출순서가 저장되었습니다');
			setIsSortMode(false);
			setSortItems([]);
			setRefreshKey(_.uniqueId());
		} catch (e) {
			if (e instanceof AxiosError) {
				console.error(e.stack);
				toast.error(e.message);
			}
		} finally {
			setIsSavingSortOrder(false);
		}
	};

	return (
		<Card>
			<div className="p-3">
				<div className="mb-3 flex items-center justify-between">
					<PageTitle>팝업 배너 목록</PageTitle>
					<div className="flex items-center gap-2">
						{isSortMode ? (
							<>
								<button
									className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-50"
									onClick={() => {
										setIsSortMode(false);
										setSortItems([]);
									}}
									disabled={isSavingSortOrder}
								>
									취소
								</button>
								<button
									className="rounded bg-[#FB7185] px-3 py-1 text-sm text-white disabled:cursor-not-allowed disabled:opacity-60"
									onClick={onSaveSortOrder}
									disabled={isSortLoading || isSavingSortOrder}
								>
									{isSavingSortOrder ? '저장 중...' : '순서 저장'}
								</button>
							</>
						) : (
							<button
								className="rounded bg-[#FB7185] px-3 py-1 text-sm text-[#FFFFFF] hover:bg-[#FB7185]"
								onClick={async () => {
									setIsSortMode(true);
									await fetchSortData();
								}}
							>
								정렬 모드
							</button>
						)}
					</div>
				</div>

				<div className="overflow-auto flex pb-2 space-x-2 justify-end items-end">
					<div className="flex space-x-2">
						<Button onButtonClicked={() => navigate(URI.POP_UP_BANNER_EDITOR)}>팝업 배너 등록</Button>
					</div>
				</div>
				{isSortMode ? (
					<div className="rounded border border-gray-200 bg-gray-50 p-3">
						<div className="mb-2 text-xs text-gray-500">드래그 또는 올리기/내리기로 노출순서를 변경하고 저장해주세요.</div>
						{isSortLoading ? (
							<div className="py-8 text-center text-sm text-gray-500">팝업 배너를 불러오는 중...</div>
						) : sortItems.length === 0 ? (
							<div className="py-8 text-center text-sm text-gray-500">정렬할 팝업 배너가 없습니다.</div>
						) : (
							<DragDropContext onDragEnd={onDragEnd}>
								<Droppable droppableId="popup-banner-sort-list">
									{(provided) => (
										<div
											ref={provided.innerRef}
											{...provided.droppableProps}
											className="space-y-2"
										>
											{sortItems.map((item, index) => (
												<Draggable
													key={String(item.popUpBannerId)}
													draggableId={String(item.popUpBannerId)}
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
																<div className="text-sm font-semibold text-gray-700">#{index + 1}</div>
																<div className="min-w-0 truncate text-sm text-gray-900">
																	[{item.popUpBannerId}] {item.title || '(제목없음)'}
																</div>
															</div>
															<div className="flex items-center gap-1">
																<button
																	className="rounded border px-2 py-1 text-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
																	onClick={() => moveItem(index, index - 1)}
																	disabled={index === 0}
																>
																	올리기
																</button>
																<button
																	className="rounded border px-2 py-1 text-xs hover:bg-gray-50 disabled:cursor-not-allowed disabled:opacity-40"
																	onClick={() => moveItem(index, index + 1)}
																	disabled={index === sortItems.length - 1}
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
					/>
				)}
			</div>
		</Card>
	);
};

export default PopUpBannerListPage;
