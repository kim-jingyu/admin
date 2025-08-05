import React, { useState, useEffect, useRef, useCallback } from "react";
import { Search, X, ChevronDown, User } from "lucide-react";
import authClient from "apis/auth";

// 셀러 검색 컴포넌트
export const SellerSearchSelect = ({ onSellerChange, selectedSeller, upperLabel = "셀러 검색", placeholder = "셀러명을 입력하세요" }) => {
	const [isOpen, setIsOpen] = useState(false);
	const [searchTerm, setSearchTerm] = useState("");
	const [sellers, setSellers] = useState([]);
	const [loading, setLoading] = useState(false);
	const [highlightedIndex, setHighlightedIndex] = useState(-1);
	const dropdownRef = useRef(null);
	const inputRef = useRef(null);

	// 모든 셀러 초기 로드
	useEffect(() => {
		fetchSellers("");
	}, []);

	// 검색어 디바운스
	useEffect(() => {
		const timeoutId = setTimeout(() => {
			if (searchTerm !== "") {
				fetchSellers(searchTerm);
			} else {
				fetchSellers("");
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
				setHighlightedIndex((prev) => (prev < sellers.length - 1 ? prev + 1 : 0));
				break;
			case "ArrowUp":
				e.preventDefault();
				setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : sellers.length - 1));
				break;
			case "Enter":
				e.preventDefault();
				if (highlightedIndex >= 0 && sellers[highlightedIndex]) {
					handleSellerSelect(sellers[highlightedIndex]);
				}
				break;
			case "Escape":
				setIsOpen(false);
				setHighlightedIndex(-1);
				break;
		}
	};

	// 셀러 데이터 fetch (실제 API 호출 시뮬레이션)
	const fetchSellers = async (searchText: string) => {
		setLoading(true);
		try {
			// 실제 API 호출
			const response = await authClient.get(`/sellers/search?searchText=${searchText}&limit=1000`);
			const filtered = response.data.data.items.filter(
				(seller) =>
					seller.name.toLowerCase().includes(searchText.toLowerCase()) || seller.email.toLowerCase().includes(searchText.toLowerCase()),
			);

			setSellers(filtered);
		} catch (error) {
			console.error("셀러 검색 실패:", error);
			setSellers([]);
		} finally {
			setLoading(false);
		}
	};

	const handleSellerSelect = (seller) => {
		onSellerChange(seller);
		setIsOpen(false);
		setHighlightedIndex(-1);
		setSearchTerm("");
	};

	const handleClearSelection = () => {
		onSellerChange(null);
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
            ${selectedSeller ? "bg-blue-50" : "bg-white"}
            hover:border-gray-400 transition-colors
          `}
					onClick={() => {
						setIsOpen(!isOpen);
						inputRef.current?.focus();
					}}
				>
					<Search className="w-4 h-4 text-gray-400 mr-2" />
					{selectedSeller ? (
						<div className="flex items-center flex-1 min-w-0">
							<User className="w-4 h-4 text-blue-600 mr-2" />
							<span className="text-sm font-medium text-blue-800 truncate">{selectedSeller.name}</span>
							<span className="text-xs text-blue-600 ml-2">({`SELLER ID : ${selectedSeller.sellerId}`})</span>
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
						{selectedSeller && (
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
										"{searchTerm}" 검색 결과 ({sellers.length}개)
									</div>
								)}

								{sellers.length === 0 ? (
									<div className="px-3 py-8 text-center text-gray-500">
										<Search className="w-8 h-8 mx-auto mb-2 text-gray-300" />
										<p className="text-sm">검색 결과가 없습니다</p>
										{searchTerm && <p className="text-xs mt-1">다른 검색어를 시도해보세요</p>}
									</div>
								) : (
									<div className="py-1">
										{sellers.map((seller, index) => (
											<div
												key={seller.sellerId}
												className={`
                          px-3 py-2 cursor-pointer transition-colors
                          ${highlightedIndex === index ? "bg-blue-50" : "hover:bg-gray-50"}
                        `}
												onClick={() => handleSellerSelect(seller)}
												onMouseEnter={() => setHighlightedIndex(index)}
											>
												<div className="flex items-center">
													<User className="w-4 h-4 text-gray-400 mr-2" />
													<div className="flex-1 min-w-0">
														<div className="flex items-center">
															<span className="font-medium text-sm truncate">
																{highlightText(seller.name, searchTerm)}
															</span>
															<span
																className={`
                                ml-2 px-2 py-1 text-xs rounded-full
                                ${seller.status === "active" ? "bg-green-100 text-green-800" : "bg-gray-100 text-gray-600"}
                              `}
															>
																{seller.isActive === true ? "활성" : "비활성"}
															</span>
														</div>
														<div className="text-xs text-gray-500 mt-1">{highlightText(seller.email, searchTerm)}</div>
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
