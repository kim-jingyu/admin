import { createContext, useContext, useState } from "react";
import { useLocation } from "react-router-dom";
import React from "react";

type ApprovalContextType = {
	isApproval: boolean;
	toggleStatus: () => void;
};

const ApprovalContext = createContext<ApprovalContextType>({} as ApprovalContextType);

export const ApprovalProvider = ({ children }) => {
	const location = useLocation();
	const [isApproval, setIsApproval] = useState(location.state?.from === "lists");

	const toggleStatus = () => setIsApproval(!isApproval);

	return <ApprovalContext.Provider value={{ isApproval, toggleStatus }}>{children}</ApprovalContext.Provider>;
};

export const useApproval = () => useContext(ApprovalContext);
