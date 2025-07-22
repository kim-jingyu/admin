// contexts/ProductParamContext.tsx
import React, { createContext, useContext, useState } from "react";

export type ProductParams = {
	yearMonth?: string;
	categoryId?: number;
	status?: string;
	statusList?: string;
	isLatest?: boolean;
	isDisplayed?: boolean;
	sellerId?: number;
};

type ProductParamContextType = {
	productParams: ProductParams;
	setProductParams: React.Dispatch<React.SetStateAction<ProductParams>>;
};

const ProductParamContext = createContext<ProductParamContextType | undefined>(undefined);

export const ProductParamProvider = ({ children, value: initialValue }: { children: React.ReactNode; value?: ProductParams }) => {
	const [productParams, setProductParams] = useState<ProductParams>(initialValue);

	return <ProductParamContext.Provider value={{ productParams, setProductParams }}>{children}</ProductParamContext.Provider>;
};

export const useProductParams = () => {
	const context = useContext(ProductParamContext);
	if (!context) {
		throw new Error("useProductParams must be used within ProductParamProvider");
	}
	return context;
};
