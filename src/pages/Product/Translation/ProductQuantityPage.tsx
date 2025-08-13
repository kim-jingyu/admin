import authClient from "apis/auth";
import Card from "components/Card";
import InputUpperLabel from "components/Form/Input/Label/InputUpper";
import PageTitle from "components/Title/Page";
import React, { useEffect, useMemo, useRef, useState } from "react";
import { useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { generateVariantOptions, VariantOption } from "../../../utils/variantOptionUtil";
import { useProductParams } from "../../../contexts/ProductParamContext";
import { COLOR_ATTRIBUTE_ID, SIZE_ATTRIBUTE_ID } from "../../../common/config";

interface AttributeType {
  id: number;
  name: string;
  values: AttributeValue[];
}

interface AttributeValue {
  id: number;
  value: string;
  group?: string;
  sortOrder?: number;
}

interface Option {
  id?: number | null;
  attributeTypeId: number;
  attributeValueId: number;
  stock: number;
  additionalPrice: number;
}

const ProductQuantityPage = () => {
  const additionalParams = useProductParams();
  const { productId } = useParams();
  const quillRef = useRef(null);
  const [productOptions, setProductOptions] = useState<Option[]>([]);
  const [attributeTypes, setAttributeTypes] = useState<AttributeType[]>([]);
  const [attributeValues, setAttributeValues] = useState<{ [key: number]: AttributeValue[] }>({});
  const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>([]);

  const selectedColors = productOptions
    .filter((opt) => opt.attributeTypeId === COLOR_ATTRIBUTE_ID)
    .map((opt) => opt.attributeValueId);

  const selectedSizes = productOptions
    .filter((opt) => opt.attributeTypeId === SIZE_ATTRIBUTE_ID)
    .map((opt) => opt.attributeValueId);

  const colorTypeId = useMemo(() => {
    return attributeTypes.find((t) => t.name === "color")?.id;
  }, [attributeTypes]);

  const sizeTypeId = useMemo(() => {
    return attributeTypes.find((t) => t.name === "size")?.id;
  }, [attributeTypes]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (productId && isInitialDataLoaded) {
      loadProductData();
    }
  }, [productId, isInitialDataLoaded]);

  const loadInitialData = async () => {
    try {
      const [attributeTypeRes] = await Promise.all([
        authClient.get("/attributes/type-values?isOption=true"),
      ]);
      const attributeTypes = attributeTypeRes.data.data.items;
      setAttributeTypes(attributeTypes);

      const attributeValues = attributeTypes.map((attr: AttributeType) => attr.values);
      const valueMap = attributeTypes.reduce((acc: { [key: number]: AttributeValue[] }, attr: AttributeType, index: number) => {
        acc[attr.id] = attributeValues[index] || [];
        return acc;
      }, {});
      setAttributeValues(valueMap);

      setIsInitialDataLoaded(true);
    } catch (error) {
      console.error("Error loading initial data:", error);
      toast.error("초기 데이터를 불러오는데 실패했습니다.");
    }
  };

  const loadProductData = async () => {
    try {
      const [productRes, attributesRes] = await Promise.all([
        authClient.get(`/products/${productId}/latest`),
        authClient.get(`/product-attributes/products/${productId}/with-option?isOption=true`),
      ]);
      const product = productRes.data.data;
      const attributes = attributesRes.data.data ?? [];

      const options = attributes.map((attr: any) => ({
        id: attr.id,
        attributeTypeId: attr.attributeType.id,
        attributeValueId: attr.attributeValue.id,
        stock: parseInt(attr.stock, 10) || 0,
        additionalPrice: parseFloat(attr.additionalPrice) || 0,
      }));

      setProductOptions(options);
      generateVariantOptions(product, setVariantOptions);

      quillRef.current?.setContents(product.contents || []);
    } catch (error) {
      console.error("Error loading product:", error);
      toast.error("상품 정보를 불러오는데 실패했습니다.");
    }
  };

  return (
    <div className="w-full mb-6">
        <h2 className="text-xl font-bold mb-4">재고 정보</h2>

        {selectedColors.length > 0 ? (
        selectedSizes.length > 0 && (
            <div className="border rounded-lg p-4 space-y-4">
            <table className="table-fixed w-full border mt-4">
                <thead>
                <tr className="bg-gray-100">
                    <th className="border p-2 text-center w-1/3">색상</th>
                    <th className="border p-2 text-center w-1/3">사이즈</th>
                    <th className="border p-2 text-center w-1/3">수량</th>
                </tr>
                </thead>
                <tbody>
                {selectedColors.map((colorId) =>
                    selectedSizes.map((sizeId) => {
                    const color = attributeValues[colorTypeId]?.find((v) => v.id === colorId);
                    const size = attributeValues[sizeTypeId]?.find((v) => v.id === sizeId);
                    if (!color || !size) return null;

                    const existing = variantOptions.find(
                        (v) => v.colorId === colorId && v.sizeId === sizeId
                    );

                    return (
                        <tr key={`${colorId}-${sizeId}`}>
                        <td className="border p-2 text-center">{color.value}</td>
                        <td className="border p-2 text-center">{size.value}</td>
                        <td className="border p-2 text-center">
                            {existing?.quantity ?? ""}
                        </td>
                        </tr>
                    );
                    })
                )}
                </tbody>
            </table>
            </div>
        )
        ) : (
        <div className="border rounded-lg p-4 space-y-4">
            <table className="table-fixed w-full border mt-4">
            <thead>
                <tr className="bg-gray-100">
                <th className="border p-2 text-center w-1/2">사이즈</th>
                <th className="border p-2 text-center w-1/2">수량</th>
                </tr>
            </thead>
            <tbody>
                {selectedSizes.map((sizeId) => {
                const size = attributeValues[sizeTypeId]?.find((v) => v.id === sizeId);
                if (!size) return null;

                const existing = variantOptions.find((v) => v.sizeId === sizeId);

                return (
                    <tr key={`${sizeId}`}>
                    <td className="border p-2 text-center">{size.value}</td>
                    <td className="border p-2 text-center">
                        {existing?.quantity ?? ""}
                    </td>
                    </tr>
                );
                })}
            </tbody>
            </table>
        </div>
        )}
    </div>
  );
};

export default ProductQuantityPage;