import { Column } from 'components/Table/Simple';
import _ from 'lodash';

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