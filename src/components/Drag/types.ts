import { ReactNode } from "react";

export type Item = {
    id: string;
    content: ReactNode;
    sub_items?: Item[];
    hideSubItems?: boolean;
};

export interface DragListProps {
    itemsExternal?: Item[];
    setItemsExternal?: (items: Item[]) => void;
    isGripTop?: boolean;
}