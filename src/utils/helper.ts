import _ from 'lodash';

export const INTENDED_EMPTY_TEXT = "    \n";

export const isEmptyOps = (ops) => {
    return _.isEmpty(ops) || (ops.length === 1 && ops[0].insert === "\n");
}

export const isIntendedEmptyOp = (op) => {
    return op.insert === INTENDED_EMPTY_TEXT;
}
