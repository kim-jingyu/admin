import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, ChevronDown, User } from "lucide-react";
import authClient from "apis/auth";

// 셀러 검색 컴포넌트
export const InfluencerSearchSelect = ({
	onInfluencerChange,
	selectedInfluencer,
	upperLabel = "인플루언서 검색",
	placeholder = "인플루언서ID을 입력하세요",
}) => {
	const [isOpen, setIsOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [influencers, setInfluencers] = useState([]);
	const [loading, setLoading] = useState(false);
	const [highlightedIndex, setHighlightedIndex] = useState(-1);
	const dropdownRef = useRef(null);
	const inputRef = useRef(null);

	// 모든 셀러 초기 로드
	useEffect(() => {
		fetchInfluencers("");
	}, []);

	// 검색어 디바운스
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			if (searchTerm !== "") {
				fetchInfluencers(searchTerm);
			} else {
				fetchInfluencers("");
			}
		}, 300);

		return () => clearTimeout(timeoutId);
	}, [searchTerm]);

	useEffect(() => {
		const handleClickOutside = (event) => {
			if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
				setIsOpen(false);
				setHighlightedIndex(-1);
			}
		};

		document.addEventListener("mousedown", handleClickOutside);
		return () => document.removeEventListener("mousedown", handleClickOutside);
	}, []);

	const handleKeyDown = (e) => {
		if (!isOpen) {
			if (e.key === "Enter" || e.key === "ArrowDown") {
				setIsOpen(true);
				setHighlightedIndex(0);
			}
			return;
		}

		switch (e.key) {
			case "ArrowDown":
				e.preventDefault();
				setHighlightedIndex((prev) => (prev < influencers.length - 1 ? prev + 1 : 0));
				break;
			case "ArrowUp":
				e.preventDefault();
				setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : influencers.length - 1));
				break;
			case "Enter":
				e.preventDefault();
				if (highlightedIndex >= 0 && influencers[highlightedIndex]) {
					handleInfluencerSelect(influencers[highlightedIndex]);
				}
				break;
			case "Escape":
				setIsOpen(false);
				setHighlightedIndex(-1);
				break;
		}
	};
	const fetchInfluencers = async (searchText: string) => {
		setLoading(true);
		try {
			// 실제 API 호출
			const response = await authClient.get(`/influencers/search?query=${searchText}&limit=1000`);
			const filtered = response.data.data.items.filter(
				(influencer) =>
					influencer.name.toLowerCase().includes(searchText.toLowerCase()) ||
					influencer.email.toLowerCase().includes(searchText.toLowerCase()),
			);
			setInfluencers(filtered);
		} catch (error) {
			console.error("셀러 검색 실패:", error);
			setInfluencers([]);
		} finally {
			setLoading(false);
		}
	};

	const handleInfluencerSelect = (influencer) => {
		onInfluencerChange(influencer);
		setIsOpen(false);
		setHighlightedIndex(-1);
		setSearchTerm("");
	};

	const handleClearSelection = () => {
		onInfluencerChange(null);
		setSearchTerm("");
	};

	const handleInputChange = (e) => {
		setSearchTerm(e.target.value);
		if (!isOpen) {
			setIsOpen(true);
		}
		setHighlightedIndex(-1);
	};

	const highlightText = (text, highlight) => {
		if (!highlight) return text;

		const parts = text.split(new RegExp(`(${highlight})`, "gi"));
		return parts.map((part, index) =>
			part.toLowerCase() === highlight.toLowerCase() ? (
				<span key={index} className="bg-yellow-200 font-semibold">
					{part}
				</span>
			) : (
				part
			),
		);
	};

	return (
		<div className="relative" ref={dropdownRef}>
			{upperLabel && <label className="block text-sm font-medium text-gray-700 mb-1">{upperLabel}</label>}

			<div className="relative">
				<div
					className={`
            flex items-center w-full px-3 py-2 border rounded-md cursor-text
            ${isOpen ? "border-blue-500 ring-1 ring-blue-500" : "border-gray-300"}
            ${selectedInfluencer ? "bg-blue-50" : "bg-white"}
            hover:border-gray-400 transition-colors
          `}
					onClick={() => {
						setIsOpen(!isOpen);
						inputRef.current?.focus();
					}}
				>
					<Search className="w-4 h-4 text-gray-400 mr-2" />

					{selectedInfluencer ? (
						<div className="flex items-center flex-1 min-w-0">
							<User className="w-4 h-4 text-blue-600 mr-2" />
							<span className="text-sm font-medium text-blue-800 truncate">{selectedInfluencer.name}</span>
							<span className="text-xs text-blue-600 ml-2">({selectedInfluencer.influencerId})</span>
						</div>
					) : (
						<input
							ref={inputRef}
							type="text"
							value={searchTerm}
							onChange={handleInputChange}
							onKeyDown={handleKeyDown}
							placeholder={placeholder}
							className="flex-1 bg-transparent outline-none text-sm"
						/>
					)}

					<div className="flex items-center ml-2">
						{selectedInfluencer && (
							<button
								onClick={(e) => {
									e.stopPropagation();
									handleClearSelection();
								}}
								className="p-1 hover:bg-gray-200 rounded-full transition-colors"
							>
								<X className="w-3 h-3 text-gray-500" />
							</button>
						)}
						<ChevronDown className={`w-4 h-4 text-gray-400 ml-1 transition-transform ${isOpen ? "rotate-180" : ""}`} />
					</div>
				</div>

				{isOpen && (
					<div className="absolute z-[9999] w-full mt-1 bg-white border border-gray-300 rounded-md shadow-lg max-h-60 overflow-y-auto">
						{loading ? (
							<div className="flex items-center justify-center py-3">
								<div className="animate-spin rounded-full h-4 w-4 border-b-2 border-blue-600"></div>
								<span className="ml-2 text-sm text-gray-600">검색 중...</span>
							</div>
						) : (
							<>
								{searchTerm && (
									<div className="px-3 py-2 text-xs text-gray-500 border-b border-gray-100">
										"{searchTerm}" 검색 결과 ({influencers.length}개)
									</div>
								)}

								{influencers.length === 0 ? (
									<div className="px-3 py-8 text-center text-gray-500">
										<Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
										<p className="text-sm">검색 결과가 없습니다</p>
										{searchTerm && <p className="text-xs mt-1">다른 검색어를 시도해보세요</p>}
									</div>
								) : (
									<div className="py-1">
										{influencers.map((influencer, index) => (
											<div
												key={influencer.influencerId}
												className={`
                          px-3 py-2 cursor-pointer transition-colors
                          ${highlightedIndex === index ? "bg-blue-50" : "hover:bg-gray-50"}
                        `}
												onClick={() => handleInfluencerSelect(influencer)}
												onMouseEnter={() => setHighlightedIndex(index)}
											>
												<div className="flex items-center">
													<User className="w-4 h-4 text-gray-400 mr-2" />
													<div className="flex-1 min-w-0">
														<div className="flex items-center">
															<span className="font-medium text-sm truncate">
																{highlightText(influencer.name, searchTerm)}
															</span>
															<span
																className={`
                                ml-2 px-2 py-1 text-xs rounded-full
                                ${influencer.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}
                              `}
															>
																{influencer.isActive === true ? "활성" : "비활성"}
															</span>
														</div>
														<div className="text-xs text-gray-500 mt-1">
															{highlightText(influencer.email, searchTerm)}
														</div>
													</div>
												</div>
											</div>
										))}
									</div>
								)}
							</>
						)}
					</div>
				)}
			</div>
		</div>
	);
};
