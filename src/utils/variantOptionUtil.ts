export type VariantOption = {
    sizeId: number;
    quantity: number;
    colorId?: number;
};

export const generateVariantOptions = (product, setVariantOptions: (value: (((prevState: VariantOption[]) => VariantOption[]) | VariantOption[])) => void) => {
    const variantOptions = product.attributeCombinations
        .map((combination: any) => {
            const mappings = combination.combinationsMapping || [];

            const colorAttr = mappings.find(
                (m: any) => m.attribute?.attributeType?.name === 'color'
            );
            const sizeAttr = mappings.find(
                (m: any) => m.attribute?.attributeType?.name === 'size'
            );

            if (!sizeAttr) return null;

            return {
                sizeId: sizeAttr.attribute.attributeValue.id,
                quantity: combination.quantity,
                ...(colorAttr && { colorId: colorAttr.attribute.attributeValue.id }),
            };
        })
        .filter(Boolean);

    setVariantOptions(variantOptions);
}