import { TicketCategory, TicketPriority } from '@prisma/client';
export declare class CreateTicketDto {
    subject: string;
    category: TicketCategory;
    message: string;
    orderId?: string;
    productId?: string;
    priority?: TicketPriority;
}
export declare class ReplyTicketDto {
    message: string;
    attachment?: string;
    isInternal?: boolean;
}
export declare class UpdateTicketStatusDto {
    status: any;
    priority?: any;
}
