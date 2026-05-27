import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { LicenseKeysService } from '../license-keys/license-keys.service';
export declare class OrdersService {
    private prisma;
    private licenseKeysService;
    constructor(prisma: PrismaService, licenseKeysService: LicenseKeysService);
    private generateOrderNumber;
    checkout(userId: string, dto: CreateOrderDto): Promise<({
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
        payment: {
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
    }) | null>;
    findMyOrders(userId: string): Promise<({
        items: ({
            product: {
                id: string;
                name: string;
                slug: string;
            };
            licenseKey: {
                id: string;
                status: import("@prisma/client").$Enums.LicenseStatus;
                maskedKey: string;
            } | null;
        } & {
            id: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            productId: string;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            quantity: number;
            orderId: string;
        })[];
        payment: {
            id: string;
            status: import("@prisma/client").$Enums.PaymentStatus;
            amount: import("@prisma/client-runtime-utils").Decimal;
            method: import("@prisma/client").$Enums.PaymentMethod;
            paidAt: Date | null;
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
    })[]>;
    findById(id: string, userId?: string): Promise<{
        promoCode: {
            id: string;
            code: string;
            discountAmount: import("@prisma/client-runtime-utils").Decimal | null;
            discountPercent: number | null;
        } | null;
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
                createdAt: Date;
                updatedAt: Date;
                deletedAt: Date | null;
                keyValue: string;
                maskedKey: string;
                expiredAt: Date | null;
                soldAt: Date | null;
                notes: string | null;
                productId: string;
                orderItemId: string | null;
            } | null;
        } & {
            id: string;
            price: import("@prisma/client-runtime-utils").Decimal;
            productId: string;
            subtotal: import("@prisma/client-runtime-utils").Decimal;
            quantity: number;
            orderId: string;
        })[];
        payment: {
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
    }>;
    findAll(page?: number, limit?: number): Promise<{
        orders: ({
            user: {
                id: string;
                name: string;
                email: string;
            };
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
            payment: {
                id: string;
                status: import("@prisma/client").$Enums.PaymentStatus;
                amount: import("@prisma/client-runtime-utils").Decimal;
                method: import("@prisma/client").$Enums.PaymentMethod;
                paidAt: Date | null;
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
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    updateStatus(id: string, dto: UpdateOrderStatusDto): Promise<{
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
        payment: {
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
    }>;
    assignLicenseKeys(orderId: string): Promise<void>;
}
