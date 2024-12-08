import { isIntendedEmptyOp } from "utils/helper";

// pink
export const VARIABLE_BG_COLOR = "#ffcccc";

export const assembleQuillContentsWithFields = (contents, isTranslated) => {
    console.log("[assembleQuillContentsWithFields] contents, fields, isTranslated, bgColor", contents, isTranslated);
    const newContents = contents.ops.flatMap((op) => {
        return op;
    }).filter((op) => !isIntendedEmptyOp(op));
    return newContents;
}
