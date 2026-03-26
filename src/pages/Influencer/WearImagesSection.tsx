import React from 'react';
import { DragDropContext, Draggable, Droppable } from 'react-beautiful-dnd';
import ImageDropper from 'components/Form/Input/Image/ImageDropper';
import { getImageUrl } from '../../utils/image.util';

type WearImagesSectionProps = {
	label?: string;
	images: string[];
	maxImages?: number;
	onDragEnd: (result: any) => void;
	onDelete: (index: number) => void;
	onFilesSelected: (files: FileList) => void;
};

export default function WearImagesSection({
	label = '着装イメージ',
	images,
	maxImages = 5,
	onDragEnd,
	onDelete,
	onFilesSelected,
}: WearImagesSectionProps) {
	return (
		<div className="space-y-4 md:col-span-2 w-full">
			<label className="block text-sm font-medium text-gray-700">{label}</label>

			<DragDropContext onDragEnd={onDragEnd}>
				<Droppable
					droppableId="images"
					direction="horizontal"
				>
					{(provided) => (
						<div
							ref={provided.innerRef}
							{...provided.droppableProps}
							className="
                w-full min-w-0
                flex items-center gap-4
                overflow-x-auto
                py-2
              "
						>
							{/* 이미지 목록 */}
							{images.map((img, index) => {
								const draggableId = `${img}-${index}`;
								// 서버/업로드 소스에 따라 `path` 또는 full URL이 섞일 수 있어 방어적으로 처리합니다.
								const src = img?.startsWith('http') ? img : getImageUrl(img) || '';

								return (
									<Draggable
										key={draggableId}
										draggableId={draggableId}
										index={index}
									>
										{(provided) => (
											<div
												ref={provided.innerRef}
												{...provided.draggableProps}
												{...provided.dragHandleProps}
												className="relative w-32 h-32 flex-shrink-0 border rounded-lg"
											>
												<button
													type="button"
													onClick={() => onDelete(index)}
													className="absolute -top-2 -right-2 w-6 h-6 bg-red-500 text-white rounded-full"
												>
													×
												</button>
												<img
													src={src}
													alt={`${index + 1}번째 이미지`}
													className="w-full h-full object-cover rounded-lg"
												/>
											</div>
										)}
									</Draggable>
								);
							})}

							{provided.placeholder}

							{/* 이미지 업로더 */}
							<ImageDropper onFilesSelected={onFilesSelected} />

							{/* 안내 문구 (이미지 없을 때만) */}
							{images.length === 0 && (
								<div className="text-[11px] text-pink-500 font-bold leading-tight ml-2 whitespace-nowrap">
									*代表画像{maxImages}枚(着用ショット)
									<br />
									正方形画像1080px × 1080px推奨 (5MB以下 / JPG・PNG・GIF)
								</div>
							)}
						</div>
					)}
				</Droppable>
			</DragDropContext>
		</div>
	);
}
