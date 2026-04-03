import authClient from './axios/auth';
import { PreSaleProductApprovalStatus } from 'common/enums';

export interface GetPreSaleProductListParams {
	searchText?: string;
	limit?: number;
	page?: number;
	approvalStatus?: PreSaleProductApprovalStatus;
}

export const getPreSaleProductList = async (params: GetPreSaleProductListParams) => {
	const ret = await authClient.get(`/pre-sale-products`, {
		params: {
			searchText: params.searchText,
			limit: params.limit ?? 20,
			page: params.page ?? 1,
			approvalStatus: params.approvalStatus,
		},
	});
	return {
		items: ret.data.data.items,
		page: ret.data.data.page ?? 1,
		total: ret.data.data.total ?? 0,
	};
};
