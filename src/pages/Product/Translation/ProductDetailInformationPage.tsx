import authClient from "apis/auth";
import Card from "components/Card";
import Input from "components/Form/Input";
import Select, { SelectItem } from "components/Form/Select";
import React, { useEffect, useState } from "react";
import { toast } from "react-toastify";


interface ProductInfo {
    name: string;
    mainImage: { url: string };
    category?: { categoryId: number; name: string; measurementImageUrl: string };
}

interface Attribute {
    id: number;
    name: string;
    values: { id: number; value: string }[];
    isOption: boolean;
}

interface MeasurementField {
    id: number;
    name: string;
    categoryId: number;
    values: { id: number; value: string }[];
}

interface ProductDetail {
    attributes: { id?: number; attributeTypeId: number; attributeValueId: number }[];
    measurements: { attributeId?: number; fieldId: number; value: string; valueId?: number }[];
}

interface Props {
  productId: number;
}

const ProductDetailInformationPage: React.FC<Props> = ({ productId }) => {
    const [productInfo, setProductInfo] = useState<ProductInfo | null>(null);
    const [attributes, setAttributes] = useState<Attribute[]>([]);
    const [measurementFields, setMeasurementFields] = useState<MeasurementField[]>([]);
    const [productDetail, setProductDetail] = useState<ProductDetail>({ attributes: [], measurements: [] });
    const [sizeAttribute, setSizeAttribute] = useState<{ id: number; value: string; attributeValueId: number }[]>([]);
    const [nonOptionAttributes, setNonOptionAttributes] = useState<{ id: number; attributeTypeId: number; attributeValueId: number }[]>([]);
    const [detailsLoaded, setDetailsLoaded] = useState(false);

    useEffect(() => {
        fetchProductDetailInfo();
    }, [])

	useEffect(() => {
		if (productInfo?.category?.categoryId && !detailsLoaded) {
			fetchProductDetailAndAttributes(productInfo.category.categoryId);
		}
	}, [productInfo]);


	const fetchProductDetailInfo = async () => {
		try {
			const [res, sizeAttrRes] = await Promise.all([
				authClient.get(`/products/productId/${productId}`),
				authClient.get(`/product-attributes/products/${productId}/size-type-values`),
			]);
			setProductInfo({
				name: res.data.data.name,
				mainImage: { url: res.data.data.mainImage },
				category: res.data.data.category,
			});

			const sizeAttr = sizeAttrRes.data.data || [];
			const uniqueSizeAttr = sizeAttr.filter((item, index, self) => self.findIndex((i) => i.id === item.id) === index);
			setSizeAttribute(uniqueSizeAttr);
		} catch (error) {
			console.error("Error fetching product detail info:", error);
			toast.error("상품 상세 정보를 가져오는데 실패하였습니다.");
		}
	};

	const fetchProductDetailAndAttributes = async (categoryId: number) => {
		try {
			const [measRes, fieldRes, attrTypeRes, attrRes] = await Promise.all([
				authClient.get(`/products/${productId}/measurements`),
				authClient.get(`/measurements/fields?categoryId=${categoryId}&withNull=true`),
				authClient.get("/attributes/type-values?isOption=false"),
				authClient.get(`/product-attributes/products/${productId}/with-option?isOption=false`),
			]);

			const attributeTypes = attrTypeRes.data.data.items;
			const attributeValues = attributeTypes.map((attr: Attribute) => attr.values);
			const nonOptionAttributes = attrRes.data.data;
			const attributes = attributeTypes.map((attr: Attribute, index: number) => ({
				id: attr.id,
				name: attr.name,
				values: attributeValues[index] || [],
				isOption: attr.isOption || false,
			}));

			setAttributes(attributes.filter((attr: Attribute) => !attr.isOption));
			setNonOptionAttributes(nonOptionAttributes);

			const measurementFields = fieldRes.data.data.items.map((field: any) => ({
				id: field.measurementFieldId,
				name: field.name,
				categoryId: field.categoryId || categoryId,
				values: field.values || [],
			}));
			
			const validMeasurements = measRes.data.data
				.map((m: any) => ({
					attributeId: m.attribute?.id ?? m.measurementValueId,
					fieldId: m.field.measurementFieldId,
					value: m.value,
				}))
				.filter((m: any) => measurementFields.some((field) => field.id === m.fieldId));
			
			setMeasurementFields(measurementFields);
			setProductDetail({
				attributes: nonOptionAttributes.map((attr: any) => ({
					id: attr.id,
					attributeTypeId: attr.attributeType.id,
					attributeValueId: attr.attributeValue.id,
				})),
				measurements: validMeasurements,
			});

			setDetailsLoaded(true);
		} catch (error) {
			console.error("Error fetching product detail:", error);
			toast.error("상품 상세 정보를 가져오는데 실패하였습니다.");
			setDetailsLoaded(true);
		}
	};

    return (
        <div className="w-full mb-6">
            <h2 className="text-xl font-bold mb-4">상품 상세 정보</h2>
            <Card>
                <div className="p-4 space-y-6">
                    <section>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">옵션 정보</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                            {attributes.map((attr) => {
                            const selectedAttributeValue = productDetail.attributes.find(
                                (a) => a.attributeTypeId === attr.id
                            )?.attributeValueId;
                            const selectedItem = attr.values.find(
                                (val) => val.id === selectedAttributeValue
                            );

                            return (
                                <div key={attr.id} className="flex items-center space-x-2">
                                    <label className="block text-gray-700 font-semibold w-20">{attr.name}:</label>
                                    {selectedItem ? selectedItem.value : "-"}
                                </div>
                            );
                            })}
                        </div>
                    </section>

                    <section>
                        <h3 className="text-lg font-semibold text-gray-900 mb-4">측정값 정보</h3>
                        {measurementFields.length === 0 && <p className="text-gray-500">이 카테고리에 대한 측정 필드가 없습니다.</p>}
                        <div className="space-y-4">
                            {sizeAttribute.length > 0 ? (
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    {sizeAttribute.map((size) => (
                                        <div key={size.id} className="border p-4 rounded-lg">
                                            <h4 className="text-md font-semibold text-gray-800 mb-4">{size.value}</h4>
                                            {measurementFields.map((field) => {
                                                const measurement = productDetail.measurements.find(
                                                    (m) => m.fieldId === field.id && m.attributeId === size.id,
                                                );
                                                return (
                                                    <div key={`${size.id}-${field.id}`} className="flex items-center space-x-2 mb-4">
                                                        <label className="block text-gray-700 font-medium w-32">{field.name}</label>
                                                        {measurement?.value || ""}
                                                    </div>
                                                );
                                            })}
                                        </div>
                                    ))}
                                </div>
                            ) : (
                                measurementFields.map((field) => {
                                    const measurement = productDetail.measurements.find((m) => m.fieldId === field.id && !m.attributeId);
                                    return (
                                        <div key={field.id} className="flex items-center space-x-2">
                                            <label className="block text-gray-700 font-semibold w-32">{field.name}</label>
                                            {measurement?.value || ""}
                                        </div>
                                    );
                                })
                            )}
                        </div>
                    </section>
                </div>
            </Card>
        </div>
    )
}

export default ProductDetailInformationPage;