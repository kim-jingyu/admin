import authClient from "apis/auth";
import Card from "components/Card";
import Button from "components/Form/Button";
import InputUpperLabel from "components/Form/Input/Label/InputUpper";
import PageTitle from "components/Title/Page";
import React, {useEffect, useMemo, useState} from "react";
import { useNavigate, useParams } from "react-router-dom";
import { toast } from "react-toastify";
import { generateVariantOptions, VariantOption } from "utils/variantOptionUtil";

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

const ProductQuantityEditorPage = () => {
  const navigate = useNavigate();
  const { productId } = useParams();

  const [attributeTypes, setAttributeTypes] = useState<AttributeType[]>([]);
  const [attributeValues, setAttributeValues] = useState<{ [key: number]: AttributeValue[] }>({});
  const [isInitialDataLoaded, setIsInitialDataLoaded] = useState(false);

  const [selectedOptions, setSelectedOptions] = useState<{ [typeId: number]: Set<number> }>({});
  const [variantOptions, setVariantOptions] = useState<VariantOption[]>([]);

  useEffect(() => {
    loadInitialData();
  }, []);

  useEffect(() => {
    if (productId && isInitialDataLoaded) {
      loadProductData();
    }
  }, [productId, isInitialDataLoaded]);

    useEffect(() => {
      setVariantOptions(prev => {
        const generated = generateVariantOptions(selectedOptions);

        const prevMap = new Map();
        for (const variant of prev) {
          const key = variant.attributes.map(attr => `${attr.attributeTypeId}:${attr.attributeValueId}`).sort().join('-');
          prevMap.set(key, variant.quantity);
        }
  
        return generated.map(gen => {
          const key = gen.attributes.map(attr => `${attr.attributeTypeId}:${attr.attributeValueId}`).sort().join('-');
          const existingQuantity = prevMap.get(key) || 0;
  
          return {
            ...gen,
            quantity: existingQuantity,
          };
        });
      });
    }, [selectedOptions]);

  const loadInitialData = async () => {
    try {
      const attributeTypeRes = await authClient.get("/attributes/type-values?isOption=true");
      const attrTypes = attributeTypeRes.data.data.items;
      setAttributeTypes(attrTypes);
      setAttributeValues(
        attrTypes.reduce((acc: any, attr: AttributeType) => {
          acc[attr.id] = attr.values || [];
          return acc;
        }, {})
      );
      setIsInitialDataLoaded(true);
    } catch (error) {
      toast.error("초기 데이터를 불러오는데 실패했습니다.");
    }
  };

  const loadProductData = async () => {
    try {
      const [productRes, attributesRes] = await Promise.all([
        authClient.get(`/products/${productId}/by-status`, { params: { status: 'ON_SALE' }}),
        authClient.get(`/product-attributes/products/${productId}/with-option`, { params: { isOption: true, status: 'ON_SALE' }}),
      ]);
      
      const product = productRes.data.data;
      const attributes = attributesRes.data.data ?? [];

      const selectedMap: { [typeId: number]: Set<number> } = {};
      attributes.forEach((attr: any) => {
        if (!selectedMap[attr.attributeType.id]) selectedMap[attr.attributeType.id] = new Set();
        selectedMap[attr.attributeType.id].add(attr.attributeValue.id);
      });
      setSelectedOptions(selectedMap);

      if (product.attributeCombinations) {
        const initialVariantOptions = product.attributeCombinations.map((combination: any) => ({
          quantity: combination.quantity,
          attributes: combination.combinationsMapping.map((mapping: any) => ({
            attributeTypeId: mapping.attribute.attributeType.id,
            attributeValueId: mapping.attribute.attributeValue.id,
          })),
        }));
        setVariantOptions(initialVariantOptions);
      }
    } catch (error) {
      toast.error("상품 정보를 불러오는데 실패했습니다.");
    }
  };

  return (
     <div className="w-full mb-6">
      <h2 className="text-xl font-bold mb-4">재고 정보</h2>
      <table className="table-fixed w-full border mt-4">
        <thead>
          <tr className="bg-gray-100">
            {Object.keys(selectedOptions).map((typeId) => (
              <th key={typeId} className="border p-2 text-center">
                {attributeTypes.find((a) => a.id === Number(typeId))?.name}
              </th>
            ))}
            <th className="border p-2 text-center">수량</th>
          </tr>
        </thead>
        <tbody>
          {variantOptions.map((option, index) => (
            <tr key={index}>
              {option.attributes.map((attr) => (
                <td
                  key={`${attr.attributeTypeId}-${attr.attributeValueId}`}
                  className="border p-2 text-center"
                >
                  {attributeValues[attr.attributeTypeId]?.find(
                    (v) => v.id === attr.attributeValueId
                  )?.value}
                </td>
              ))}
              <td className="border p-2 text-center">{option.quantity}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default ProductQuantityEditorPage;
