// contexts/ProductParamContext.tsx
import React, { createContext, useContext } from "react";

export type ProductParams = {
  status?: string;
  statusList?: string;
  isLatest?: boolean;
  isDisplayed?: boolean;
};

const ProductParamContext = createContext<ProductParams | undefined>(undefined);

export const ProductParamProvider = ({
  children,
  value,
}: {
  children: React.ReactNode;
  value: ProductParams;
}) => {
  return (
    <ProductParamContext.Provider value={value}>
      {children}
    </ProductParamContext.Provider>
  );
};

export const useProductParams = () => {
  const context = useContext(ProductParamContext);
  if (context === undefined) {
    throw new Error("useProductParams must be used within ProductParamProvider");
  }
  return context;
};
