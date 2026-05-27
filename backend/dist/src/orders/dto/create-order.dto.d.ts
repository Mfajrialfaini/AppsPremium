import { PaymentMethod } from '@prisma/client';
export declare class CreateOrderDto {
    promoCode?: string;
    customerName: string;
    customerEmail: string;
    customerWhatsapp?: string;
    paymentMethod: PaymentMethod;
}
