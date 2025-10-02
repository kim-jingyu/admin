import React, { useEffect, useRef, useState } from "react";

interface SmartImgProps extends React.ImgHTMLAttributes<HTMLImageElement> {
	preload?: boolean; // LCP 이미지 미리 로드
	width?: number;
	height?: number;
	size?: "small" | "medium" | "large" | "xlarge"; // 이미지 크기 옵션 추가
}

const SmartImg: React.FC<SmartImgProps> = ({ src, alt, preload, width, height, size = "medium", ...rest }) => {
	const ref = useRef<HTMLImageElement>(null);
	const [isLoaded, setIsLoaded] = useState(false);
	const [isVisible, setIsVisible] = useState(false);

	// IntersectionObserver로 lazy loading
	useEffect(() => {
		if (!ref.current) return;
		if (preload) {
			setIsVisible(true);
			return;
		}
		const observer = new window.IntersectionObserver(
			(entries) => {
				entries.forEach((entry) => {
					if (entry.isIntersecting) {
						setIsVisible(true);
						observer.disconnect();
					}
				});
			},
			{ rootMargin: "100px" },
		);
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [preload]);

	// LCP 이미지 미리 로드
	useEffect(() => {
		if (preload && src) {
			const link = document.createElement("link");
			link.rel = "preload";
			link.as = "image";
			// preload할 때는 더 작은 크기와 낮은 품질 사용
			const url = new URL(src);
			url.searchParams.set("w", "640");
			url.searchParams.set("fm", "webp");
			url.searchParams.set("q", "75");
			link.href = url.toString();
			link.setAttribute("fetchPriority", "high");
			document.head.appendChild(link);
			return () => {
				if (document.head.contains(link)) {
					document.head.removeChild(link);
				}
			};
		}
	}, [preload, src]);

	// srcset/sizes 자동 생성 (CloudFront 예시)
	const getSrcSet = (src?: string) => {
		if (!src || !src.includes("cloudfront.net")) return undefined;

		// 크기별로 다른 srcset 생성
		const sizeConfigs = {
			small: [80, 160, 240, 320],
			medium: [160, 320, 480, 640],
			large: [320, 480, 640, 768],
			xlarge: [480, 640, 768, 1024],
		};

		const sizes = sizeConfigs[size];
		return sizes
			.map((size) => {
				const url = new URL(src);
				url.searchParams.set("w", size.toString());
				// WebP 포맷 우선 적용 (브라우저가 지원하면 자동 선택)
				url.searchParams.set("fm", "webp");
				url.searchParams.set("q", "80");
				return `${url.toString()} ${size}w`;
			})
			.join(", ");
	};

	const getSizes = () => {
		const sizeConfigs = {
			small: "(max-width: 320px) 100vw, (max-width: 480px) 50vw, 33vw",
			medium: "(max-width: 480px) 100vw, (max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw",
			large: "(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw",
			xlarge: "(max-width: 768px) 100vw, (max-width: 1024px) 50vw, 33vw",
		};
		return sizeConfigs[size];
	};

	const srcSet = getSrcSet(src);
	const sizes = srcSet ? getSizes() : undefined;

	return (
		<img
			ref={ref}
			src={isVisible && !srcSet ? src : undefined}
			alt={alt}
			width={width}
			height={height}
			loading={preload ? "eager" : "lazy"}
			srcSet={isVisible ? srcSet : undefined}
			sizes={isVisible ? sizes : undefined}
			style={{
				opacity: isLoaded ? 1 : 0.5,
				transition: "opacity 0.3s",
				...rest.style,
			}}
			onLoad={() => setIsLoaded(true)}
			{...rest}
		/>
	);
};

export default SmartImg;
