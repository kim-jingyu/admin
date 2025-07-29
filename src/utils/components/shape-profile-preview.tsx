import React from "react";

interface ShapeProfilePreviewProps {
	imageUrl?: string;
	alt?: string;
	size?: number | string;
	previewText?: string;
	onRemove?: () => void;
	shape?: "circle" | "square" | "rounded";
	guideColor?: string;
}

export const ShapeImagePreview: React.FC<ShapeProfilePreviewProps> = ({
	imageUrl,
	alt = "이미지",
	size = "w-32 h-32",
	previewText = "미리보기",
	onRemove,
	shape = "circle",
	guideColor = "#fca5a5",
}) => {
	const borderRadiusStyle = shape === "circle" ? "9999px" : shape === "square" ? "0" : "0.75rem";
	const imgClass = shape === "circle" ? "rounded-full" : shape === "square" ? "rounded-none" : "rounded-lg";

	return (
		<div
			className={`relative overflow-visible flex items-center justify-center ${typeof size === "string" ? size : ""}`}
			style={{
				background: "#f3f4f6",
				borderRadius: borderRadiusStyle,
				minWidth: typeof size === "number" ? size : undefined,
				minHeight: typeof size === "number" ? size : undefined,
			}}
		>
			{onRemove && imageUrl && (
				<button
					type="button"
					className="absolute top-0 right-0 flex items-center justify-center w-8 h-8 bg-white text-rose-500 rounded-full shadow-lg border border-rose-200
                     hover:bg-rose-500 hover:text-white focus:outline-none transition z-50"
					style={{
						fontWeight: 700,
						fontSize: "1.2rem",
						boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
					}}
					onClick={onRemove}
					aria-label="이미지 삭제"
				>
					<svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
						<path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
					</svg>
				</button>
			)}

			{imageUrl ? (
				<img
					src={imageUrl}
					alt={alt}
					className={`object-cover ${imgClass} ${typeof size === "string" ? size : ""}`}
					style={{
						...(typeof size === "number" ? { width: size, height: size } : {}),
						zIndex: 1,
					}}
				/>
			) : (
				<div
					className={`flex flex-col items-center justify-center text-rose-400 font-semibold text-base ${imgClass} ${
						typeof size === "string" ? size : ""
					}`}
					style={{
						...(typeof size === "number" ? { width: size, height: size } : {}),
						zIndex: 1,
					}}
				>
					<span>{previewText}</span>
					<span className="mt-1 text-xs text-rose-300">
						{shape === "circle" ? "원형 권장" : shape === "rounded" ? "둥근 네모 권장" : "정사각형 권장"}
					</span>
				</div>
			)}
			<div
				className="pointer-events-none absolute inset-0"
				style={{
					border: `2px dashed ${guideColor}`,
					borderRadius: borderRadiusStyle,
					boxSizing: "border-box",
					zIndex: 2,
				}}
			></div>
		</div>
	);
};
