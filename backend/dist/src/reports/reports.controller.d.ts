import { ReportsService } from './reports.service';
import { ReportFilterDto } from './dto/report-filter.dto';
export declare class ReportsController {
    private readonly reportsService;
    constructor(reportsService: ReportsService);
    getDashboardStats(): Promise<{
        totalRevenue: number;
        monthlyRevenue: number;
        totalOrders: number;
        paidOrders: number;
        pendingPayments: number;
        refundRequests: number;
        activeUsers: number;
        totalProducts: number;
        lowStockProducts: unknown;
    }>;
    getDailyRevenue(): Promise<{
        date: string;
        revenue: number;
        orders: number;
    }[]>;
    getMonthlyRevenue(): Promise<{
        month: string;
        revenue: number;
        orders: number;
    }[]>;
    getOrdersByStatus(): Promise<{
        status: any;
        count: number;
    }[]>;
    getRevenueByCategory(): Promise<{
        category: any;
        revenue: number;
        orders: number;
    }[]>;
    getPaymentMethodUsage(): Promise<{
        method: any;
        count: number;
        total: number;
    }[]>;
    getBestSellers(): Promise<{
        id: string;
        name: string;
        slug: string;
        category: {
            name: string;
        };
        price: import("@prisma/client-runtime-utils").Decimal;
        soldCount: number;
        ratingAverage: number;
    }[]>;
    getRecentOrders(): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.OrderStatus;
        createdAt: Date;
        orderNumber: string;
        grandTotal: import("@prisma/client-runtime-utils").Decimal;
        customerName: string;
        items: {
            product: {
                name: string;
            };
            quantity: number;
        }[];
        payment: {
            status: import("@prisma/client").$Enums.PaymentStatus;
            method: import("@prisma/client").$Enums.PaymentMethod;
        } | null;
    }[]>;
    getPendingPayments(): Promise<({
        order: {
            id: string;
            createdAt: Date;
            orderNumber: string;
            grandTotal: import("@prisma/client-runtime-utils").Decimal;
            customerName: string;
            customerEmail: string;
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
    getLowStockProducts(): Promise<{
        id: any;
        name: any;
        slug: any;
        totalStock: number;
        availableKeys: number;
        soldKeys: number;
    }[]>;
    getRecentAuditLogs(): Promise<({
        user: {
            name: string;
            email: string;
        } | null;
    } & {
        id: string;
        createdAt: Date;
        userId: string | null;
        action: string;
        entity: string;
        entityId: string | null;
        details: string | null;
        ipAddress: string | null;
    })[]>;
    exportOrders(filter: ReportFilterDto, res: any): Promise<any>;
}
