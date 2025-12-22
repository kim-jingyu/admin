import { ShippingCompanyType } from '../../../common/constant';

export interface RedeliveryRequest {
	orderItemId: number;
	productId: number;
	combinationId: number;
	sellerId: number;
	userId: string;
	recipientName: string;
	recipientHuriName: string;
	recipientEmail: string;
	phoneNumber: string;
	shippingAddress: string;
	shippingAddressDetail: string;
	shippingAddressZipCode: string;
	quantity: number;
	shippingCompanyType: ShippingCompanyType;
}
