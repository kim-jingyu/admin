import { Column } from 'components/Table/Simple';
import _ from 'lodash';
import { json } from 'react-router-dom';

export const INTENDED_EMPTY_TEXT = "    \n";

export const isEmptyOps = (ops) => {
    return _.isEmpty(ops) || (ops.length === 1 && ops[0].insert === "\n");
}

export const isIntendedEmptyOp = (op) => {
    return op.insert === INTENDED_EMPTY_TEXT;
}

export const applySellerSelectable = (columnInfos: Column[], sellerInfos: any[]): Column[] => {
    const newColumnInfos = columnInfos.map(info => {
        if (info.field === "seller") {
            return {
                ...info,
                label: "판매자",
                render: (value) => {
                    if(_.isNil(sellerInfos)){
                        return value;
                    }
                    const seller = sellerInfos.find((elm) => elm.seller_id === value);
                    return seller?.name ?? value;
                },
                selectable: {
                    getOptions: () => {
                        return sellerInfos.map((elm) => ({ value: elm.seller_id, name: elm.name }));
                    }
                }
            }
        } else {
            return info;
        }
    })
    return newColumnInfos;
}

export const applyCategorySelectable = (columnInfos: Column[], categoryInfos: any[]): Column[] => {
    const newColumnInfos = columnInfos.map(info => {
        if (info.field === "parentCategory") {
            return {
                ...info,
                label: "상위카테고리",
                render: (value) => {
                    if(_.isNil(categoryInfos) || _.isNil(value)){
                        return value;
                    }
                    const target = JSON.parse(value)
                    const category = categoryInfos.find((elm) => elm.categoryId === target.categoryId);
                    // const category = categoryInfos.find((elm) => {
                    //     console.log(elm.categoryId, target)
                    //     if (elm.categoryId === target.categoryId)
                    //         return elm;
                    // });
                    return category?.name ?? value;
                },
                selectable: {
                    getOptions: () => {
                        return [
                            { value: null, name: "최상위 카테고리" },
                            ...categoryInfos.map((elm) => ({ value: elm.categoryId, name: elm.name }))
                        ]
                    }
                }
            }
        } else {
            return info;
        }
    })
    return newColumnInfos;
}