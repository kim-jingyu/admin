import { Collaboration } from "enum/collaboration";

export interface PreSaleProduct {
    influencerId: string;
    preSaleProductId: number | null;
    startDate: Date
    endDate: Date
    description: string;
    discountPrice: number | null;
    collaboration: Collaboration;
    isActive: boolean;
    commissionRate: number,
    contents: any | null;
}