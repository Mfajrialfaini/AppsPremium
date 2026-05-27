"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ReportsService = class ReportsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async getDashboardStats() {
        const now = new Date();
        const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);
        const [totalRevenue, monthlyRevenue, totalOrders, paidOrders, pendingPayments, refundRequests, activeUsers, totalProducts, lowStockProducts,] = await Promise.all([
            this.prisma.payment.aggregate({
                where: { status: client_1.PaymentStatus.PAID },
                _sum: { amount: true },
            }),
            this.prisma.payment.aggregate({
                where: {
                    status: client_1.PaymentStatus.PAID,
                    paidAt: { gte: startOfMonth },
                },
                _sum: { amount: true },
            }),
            this.prisma.order.count({ where: { deletedAt: null } }),
            this.prisma.order.count({
                where: {
                    status: { in: [client_1.OrderStatus.PAID, client_1.OrderStatus.COMPLETED, client_1.OrderStatus.LICENSE_SENT] },
                    deletedAt: null,
                },
            }),
            this.prisma.payment.count({ where: { status: client_1.PaymentStatus.PENDING } }),
            this.prisma.refundRequest.count({ where: { status: client_1.RefundStatus.REQUESTED } }),
            this.prisma.user.count({ where: { status: 'ACTIVE' } }),
            this.prisma.product.count({ where: { deletedAt: null } }),
            this.prisma.$queryRaw `
        SELECT p.id, p.name, p.slug, 
               COUNT(CASE WHEN lk.status = 'AVAILABLE' THEN 1 END) as availableKeys
        FROM Product p
        LEFT JOIN LicenseKey lk ON lk.productId = p.id AND lk.deletedAt IS NULL
        WHERE p.deletedAt IS NULL AND p.status = 'PUBLISHED'
        GROUP BY p.id, p.name, p.slug
        HAVING availableKeys < 5
        ORDER BY availableKeys ASC
        LIMIT 10
      `,
        ]);
        return {
            totalRevenue: Number(totalRevenue._sum.amount || 0),
            monthlyRevenue: Number(monthlyRevenue._sum.amount || 0),
            totalOrders,
            paidOrders,
            pendingPayments,
            refundRequests,
            activeUsers,
            totalProducts,
            lowStockProducts,
        };
    }
    async getDailyRevenue() {
        const thirtyDaysAgo = new Date();
        thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);
        const data = await this.prisma.$queryRaw `
      SELECT 
        DATE(paidAt) as date,
        SUM(amount) as revenue,
        COUNT(*) as orders
      FROM Payment
      WHERE status = 'PAID' AND paidAt >= ${thirtyDaysAgo}
      GROUP BY DATE(paidAt)
      ORDER BY date ASC
    `;
        const result = [];
        const current = new Date(thirtyDaysAgo);
        const today = new Date();
        while (current <= today) {
            const dateStr = current.toISOString().split('T')[0];
            const found = data.find((d) => {
                const dDate = new Date(d.date).toISOString().split('T')[0];
                return dDate === dateStr;
            });
            result.push({
                date: dateStr,
                revenue: found ? Number(found.revenue) : 0,
                orders: found ? Number(found.orders) : 0,
            });
            current.setDate(current.getDate() + 1);
        }
        return result;
    }
    async getMonthlyRevenue() {
        const twelveMonthsAgo = new Date();
        twelveMonthsAgo.setMonth(twelveMonthsAgo.getMonth() - 12);
        const data = await this.prisma.$queryRaw `
      SELECT 
        YEAR(paidAt) as year,
        MONTH(paidAt) as month,
        SUM(amount) as revenue,
        COUNT(*) as orders
      FROM Payment
      WHERE status = 'PAID' AND paidAt >= ${twelveMonthsAgo}
      GROUP BY YEAR(paidAt), MONTH(paidAt)
      ORDER BY year ASC, month ASC
    `;
        const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
        const result = [];
        const current = new Date(twelveMonthsAgo);
        const now = new Date();
        while (current <= now) {
            const y = current.getFullYear();
            const m = current.getMonth() + 1;
            const found = data.find((d) => Number(d.year) === y && Number(d.month) === m);
            result.push({
                month: `${months[m - 1]} ${y}`,
                revenue: found ? Number(found.revenue) : 0,
                orders: found ? Number(found.orders) : 0,
            });
            current.setMonth(current.getMonth() + 1);
        }
        return result;
    }
    async getOrdersByStatus() {
        const data = await this.prisma.$queryRaw `
      SELECT status, COUNT(*) as count
      FROM \`Order\`
      WHERE deletedAt IS NULL
      GROUP BY status
    `;
        return data.map((d) => ({
            status: d.status,
            count: Number(d.count),
        }));
    }
    async getRevenueByCategory() {
        const data = await this.prisma.$queryRaw `
      SELECT 
        c.name as category,
        SUM(oi.subtotal) as revenue,
        COUNT(DISTINCT o.id) as orders
      FROM OrderItem oi
      JOIN Product p ON p.id = oi.productId
      JOIN Category c ON c.id = p.categoryId
      JOIN \`Order\` o ON o.id = oi.orderId
      JOIN Payment pay ON pay.orderId = o.id AND pay.status = 'PAID'
      WHERE o.deletedAt IS NULL
      GROUP BY c.id, c.name
      ORDER BY revenue DESC
    `;
        return data.map((d) => ({
            category: d.category,
            revenue: Number(d.revenue),
            orders: Number(d.orders),
        }));
    }
    async getPaymentMethodUsage() {
        const data = await this.prisma.$queryRaw `
      SELECT method, COUNT(*) as count, SUM(amount) as total
      FROM Payment
      WHERE status = 'PAID'
      GROUP BY method
      ORDER BY count DESC
    `;
        return data.map((d) => ({
            method: d.method,
            count: Number(d.count),
            total: Number(d.total),
        }));
    }
    async getBestSellers(limit = 10) {
        return this.prisma.product.findMany({
            where: { deletedAt: null },
            select: {
                id: true,
                name: true,
                slug: true,
                price: true,
                soldCount: true,
                ratingAverage: true,
                category: { select: { name: true } },
            },
            orderBy: { soldCount: 'desc' },
            take: limit,
        });
    }
    async getRecentOrders(limit = 10) {
        return this.prisma.order.findMany({
            where: { deletedAt: null },
            select: {
                id: true,
                orderNumber: true,
                customerName: true,
                grandTotal: true,
                status: true,
                createdAt: true,
                payment: {
                    select: { status: true, method: true },
                },
                items: {
                    select: {
                        product: { select: { name: true } },
                        quantity: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async getPendingPayments(limit = 20) {
        return this.prisma.payment.findMany({
            where: { status: client_1.PaymentStatus.PENDING },
            include: {
                order: {
                    select: {
                        id: true,
                        orderNumber: true,
                        customerName: true,
                        customerEmail: true,
                        grandTotal: true,
                        createdAt: true,
                    },
                },
            },
            orderBy: { createdAt: 'asc' },
            take: limit,
        });
    }
    async getLowStockProducts() {
        const data = await this.prisma.$queryRaw `
      SELECT 
        p.id, p.name, p.slug, p.stock as totalStock,
        COUNT(CASE WHEN lk.status = 'AVAILABLE' THEN 1 END) as availableKeys,
        COUNT(CASE WHEN lk.status = 'SOLD' THEN 1 END) as soldKeys
      FROM Product p
      LEFT JOIN LicenseKey lk ON lk.productId = p.id AND lk.deletedAt IS NULL
      WHERE p.deletedAt IS NULL AND p.status = 'PUBLISHED'
      GROUP BY p.id, p.name, p.slug, p.stock
      HAVING availableKeys < 5
      ORDER BY availableKeys ASC
    `;
        return data.map((d) => ({
            id: d.id,
            name: d.name,
            slug: d.slug,
            totalStock: Number(d.totalStock),
            availableKeys: Number(d.availableKeys),
            soldKeys: Number(d.soldKeys),
        }));
    }
    async getRecentAuditLogs(limit = 20) {
        return this.prisma.auditLog.findMany({
            include: {
                user: {
                    select: { name: true, email: true },
                },
            },
            orderBy: { createdAt: 'desc' },
            take: limit,
        });
    }
    async getOrdersReport(filter) {
        const where = { deletedAt: null };
        if (filter.startDate || filter.endDate) {
            where.createdAt = {};
            if (filter.startDate)
                where.createdAt.gte = new Date(filter.startDate);
            if (filter.endDate)
                where.createdAt.lte = new Date(filter.endDate + 'T23:59:59Z');
        }
        if (filter.orderStatus) {
            where.status = filter.orderStatus;
        }
        if (filter.category) {
            where.items = {
                some: {
                    product: {
                        category: { slug: filter.category },
                    },
                },
            };
        }
        const orders = await this.prisma.order.findMany({
            where,
            include: {
                items: {
                    include: {
                        product: {
                            select: { name: true, category: { select: { name: true } } },
                        },
                    },
                },
                payment: true,
                user: { select: { name: true, email: true } },
            },
            orderBy: { createdAt: 'desc' },
        });
        let filtered = orders;
        if (filter.paymentMethod) {
            filtered = orders.filter((o) => o.payment?.method === filter.paymentMethod);
        }
        return filtered.map((o) => ({
            orderNumber: o.orderNumber,
            customer: o.customerName,
            email: o.customerEmail,
            status: o.status,
            subtotal: Number(o.subtotal),
            discount: Number(o.discountTotal),
            total: Number(o.grandTotal),
            paymentMethod: o.payment?.method || '-',
            paymentStatus: o.payment?.status || '-',
            products: o.items.map((i) => i.product.name).join(', '),
            category: o.items[0]?.product?.category?.name || '-',
            date: o.createdAt.toISOString().split('T')[0],
        }));
    }
};
exports.ReportsService = ReportsService;
exports.ReportsService = ReportsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ReportsService);
//# sourceMappingURL=reports.service.js.map