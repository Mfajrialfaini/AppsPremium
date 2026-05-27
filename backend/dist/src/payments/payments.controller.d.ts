import { PaymentsService } from './payments.service';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
export declare class PaymentsController {
    private readonly paymentsService;
    constructor(paymentsService: PaymentsService);
    findMyPayments(user: {
        id: string;
    }): Promise<({
        order: {
            id: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            orderNumber: string;
            grandTotal: import("@prisma/client-runtime-utils").Decimal;
            customerName: string;
            customerEmail: string;
            items: ({
                product: {
                    id: string;
                    name: string;
                    slug: string;
                };
            } & {
                id: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                productId: string;
                subtotal: import("@prisma/client-runtime-utils").Decimal;
                quantity: number;
                orderId: string;
            })[];
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        amount: import("@prisma/client-runtime-utils").Decimal;
        method: import("@prisma/client").$Enums.PaymentMethod;
        transactionId: string | null;
        paymentUrl: string | null;
        paidAt: Date | null;
        orderId: string;
    })[]>;
    simulate(orderId: string): Promise<({
        order: {
            items: ({
                product: {
                    id: string;
                    name: string;
                    slug: string;
                    licenseType: import("@prisma/client").$Enums.LicenseType;
                    platform: import("@prisma/client").$Enums.PlatformType;
                    activationGuide: string | null;
                };
                licenseKey: {
                    id: string;
                    status: import("@prisma/client").$Enums.LicenseStatus;
                    maskedKey: string;
                    soldAt: Date | null;
                } | null;
            } & {
                id: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                productId: string;
                subtotal: import("@prisma/client-runtime-utils").Decimal;
                quantity: number;
                orderId: string;
            })[];
            invoice: {
                id: string;
                createdAt: Date;
                orderId: string;
                invoiceNumber: string;
                pdfUrl: string | null;
            } | null;
        } & {
            id: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            orderNumber: string;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            discountTotal: import("@prisma/client-runtime-utils").Decimal;
            taxTotal: import("@prisma/client-runtime-utils").Decimal;
            grandTotal: import("@prisma/client-runtime-utils").Decimal;
            customerName: string;
            customerEmail: string;
            customerWhatsapp: string | null;
            userId: string;
            promoCodeId: string | null;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        amount: import("@prisma/client-runtime-utils").Decimal;
        method: import("@prisma/client").$Enums.PaymentMethod;
        transactionId: string | null;
        paymentUrl: string | null;
        paidAt: Date | null;
        orderId: string;
    }) | null>;
    approve(id: string, dto: ApprovePaymentDto, user: {
        id: string;
    }): Promise<({
        order: {
            items: ({
                product: {
                    id: string;
                    name: string;
                    slug: string;
                    licenseType: import("@prisma/client").$Enums.LicenseType;
                    platform: import("@prisma/client").$Enums.PlatformType;
                    activationGuide: string | null;
                };
                licenseKey: {
                    id: string;
                    status: import("@prisma/client").$Enums.LicenseStatus;
                    maskedKey: string;
                    soldAt: Date | null;
                } | null;
            } & {
                id: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                productId: string;
                subtotal: import("@prisma/client-runtime-utils").Decimal;
                quantity: number;
                orderId: string;
            })[];
            invoice: {
                id: string;
                createdAt: Date;
                orderId: string;
                invoiceNumber: string;
                pdfUrl: string | null;
            } | null;
        } & {
            id: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            orderNumber: string;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            discountTotal: import("@prisma/client-runtime-utils").Decimal;
            taxTotal: import("@prisma/client-runtime-utils").Decimal;
            grandTotal: import("@prisma/client-runtime-utils").Decimal;
            customerName: string;
            customerEmail: string;
            customerWhatsapp: string | null;
            userId: string;
            promoCodeId: string | null;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        amount: import("@prisma/client-runtime-utils").Decimal;
        method: import("@prisma/client").$Enums.PaymentMethod;
        transactionId: string | null;
        paymentUrl: string | null;
        paidAt: Date | null;
        orderId: string;
    }) | null>;
    reject(id: string): Promise<({
        order: {
            items: ({
                product: {
                    id: string;
                    name: string;
                    slug: string;
                    licenseType: import("@prisma/client").$Enums.LicenseType;
                    platform: import("@prisma/client").$Enums.PlatformType;
                    activationGuide: string | null;
                };
                licenseKey: {
                    id: string;
                    status: import("@prisma/client").$Enums.LicenseStatus;
                    maskedKey: string;
                    soldAt: Date | null;
                } | null;
            } & {
                id: string;
                price: import("@prisma/client-runtime-utils").Decimal;
                productId: string;
                subtotal: import("@prisma/client-runtime-utils").Decimal;
                quantity: number;
                orderId: string;
            })[];
            invoice: {
                id: string;
                createdAt: Date;
                orderId: string;
                invoiceNumber: string;
                pdfUrl: string | null;
            } | null;
        } & {
            id: string;
            status: import("@prisma/client").$Enums.OrderStatus;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            orderNumber: string;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            discountTotal: import("@prisma/client-runtime-utils").Decimal;
            taxTotal: import("@prisma/client-runtime-utils").Decimal;
            grandTotal: import("@prisma/client-runtime-utils").Decimal;
            customerName: string;
            customerEmail: string;
            customerWhatsapp: string | null;
            userId: string;
            promoCodeId: string | null;
        };
    } & {
        id: string;
        status: import("@prisma/client").$Enums.PaymentStatus;
        createdAt: Date;
        updatedAt: Date;
        amount: import("@prisma/client-runtime-utils").Decimal;
        method: import("@prisma/client").$Enums.PaymentMethod;
        transactionId: string | null;
        paymentUrl: string | null;
        paidAt: Date | null;
        orderId: string;
    }) | null>;
}
