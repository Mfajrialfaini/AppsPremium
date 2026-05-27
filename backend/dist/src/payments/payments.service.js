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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const orders_service_1 = require("../orders/orders.service");
const client_1 = require("@prisma/client");
let PaymentsService = class PaymentsService {
    prisma;
    ordersService;
    constructor(prisma, ordersService) {
        this.prisma = prisma;
        this.ordersService = ordersService;
    }
    async findByOrder(orderId) {
        const payment = await this.prisma.payment.findUnique({
            where: { orderId },
            include: {
                order: {
                    select: {
                        id: true,
                        orderNumber: true,
                        status: true,
                        grandTotal: true,
                        customerName: true,
                        customerEmail: true,
                    },
                },
            },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        return payment;
    }
    async findMyPayments(userId) {
        return this.prisma.payment.findMany({
            where: {
                order: {
                    userId,
                    deletedAt: null,
                },
            },
            include: {
                order: {
                    select: {
                        id: true,
                        orderNumber: true,
                        status: true,
                        grandTotal: true,
                        customerName: true,
                        customerEmail: true,
                        items: {
                            include: {
                                product: {
                                    select: { id: true, name: true, slug: true },
                                },
                            },
                        },
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async approve(paymentId, dto, adminUserId) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: { order: { include: { items: true } } },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.status === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException('Payment has already been approved');
        }
        if (payment.status === client_1.PaymentStatus.FAILED) {
            throw new common_1.BadRequestException('Cannot approve a failed payment');
        }
        const orderId = payment.orderId;
        const order = payment.order;
        await this.prisma.payment.update({
            where: { id: paymentId },
            data: {
                status: client_1.PaymentStatus.PAID,
                paidAt: new Date(),
                transactionId: dto.transactionId,
            },
        });
        await this.prisma.order.update({
            where: { id: orderId },
            data: { status: client_1.OrderStatus.PAID },
        });
        let allKeysAssigned = true;
        for (const item of order.items) {
            const availableKey = await this.prisma.licenseKey.findFirst({
                where: {
                    productId: item.productId,
                    status: 'AVAILABLE',
                    deletedAt: null,
                },
                orderBy: { createdAt: 'asc' },
            });
            if (availableKey) {
                await this.prisma.licenseKey.update({
                    where: { id: availableKey.id },
                    data: {
                        orderItemId: item.id,
                        status: 'SOLD',
                        soldAt: new Date(),
                    },
                });
            }
            else {
                allKeysAssigned = false;
            }
        }
        if (!allKeysAssigned) {
            await this.prisma.order.update({
                where: { id: orderId },
                data: { status: client_1.OrderStatus.PROCESSING },
            });
            const adminRoles = await this.prisma.userRole.findMany({
                where: {
                    role: { name: { in: ['ADMIN', 'SUPER_ADMIN'] } },
                },
                select: { userId: true },
            });
            for (const ar of adminRoles) {
                await this.prisma.notification.create({
                    data: {
                        userId: ar.userId,
                        title: 'License Key Stock Alert',
                        message: `Order ${order.orderNumber} has been paid but there are not enough license keys in stock. Please add more keys and resend.`,
                    },
                });
            }
            await this.prisma.auditLog.create({
                data: {
                    userId: adminUserId,
                    action: 'PAYMENT_APPROVED_INSUFFICIENT_STOCK',
                    entity: 'Payment',
                    entityId: paymentId,
                    details: `Payment approved for order ${order.orderNumber} but insufficient license key stock. Order set to PROCESSING.`,
                },
            });
            return this.getPaymentWithOrder(paymentId);
        }
        await this.prisma.order.update({
            where: { id: orderId },
            data: { status: client_1.OrderStatus.LICENSE_SENT },
        });
        const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
        await this.prisma.invoice.create({
            data: {
                orderId,
                invoiceNumber,
            },
        });
        await this.prisma.notification.create({
            data: {
                userId: order.userId,
                title: 'License Key Telah Dikirim! 🎉',
                message: `Pembayaran untuk pesanan ${order.orderNumber} telah dikonfirmasi. License key kamu sudah tersedia di halaman My Licenses. Terima kasih telah berbelanja di AppVault!`,
            },
        });
        await this.prisma.auditLog.create({
            data: {
                userId: adminUserId,
                action: 'PAYMENT_APPROVED_LICENSE_SENT',
                entity: 'Payment',
                entityId: paymentId,
                details: `Payment approved and license keys sent for order ${order.orderNumber}. Invoice ${invoiceNumber} created.`,
            },
        });
        await this.prisma.order.update({
            where: { id: orderId },
            data: { status: client_1.OrderStatus.COMPLETED },
        });
        return this.getPaymentWithOrder(paymentId);
    }
    async reject(paymentId) {
        const payment = await this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: { order: true },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found');
        }
        if (payment.status === client_1.PaymentStatus.PAID) {
            throw new common_1.BadRequestException('Cannot reject an already paid payment');
        }
        await this.prisma.payment.update({
            where: { id: paymentId },
            data: { status: client_1.PaymentStatus.FAILED },
        });
        await this.prisma.order.update({
            where: { id: payment.orderId },
            data: { status: client_1.OrderStatus.CANCELLED },
        });
        const orderItems = await this.prisma.orderItem.findMany({
            where: { orderId: payment.orderId },
        });
        for (const item of orderItems) {
            await this.prisma.product.update({
                where: { id: item.productId },
                data: {
                    stock: { increment: item.quantity },
                    soldCount: { decrement: item.quantity },
                },
            });
        }
        await this.prisma.notification.create({
            data: {
                userId: payment.order.userId,
                title: 'Pembayaran Ditolak',
                message: `Pembayaran untuk pesanan ${payment.order.orderNumber} tidak dapat diverifikasi. Silakan hubungi support jika ada pertanyaan.`,
            },
        });
        return this.getPaymentWithOrder(paymentId);
    }
    async simulate(orderId) {
        const payment = await this.prisma.payment.findUnique({
            where: { orderId },
        });
        if (!payment) {
            throw new common_1.NotFoundException('Payment not found for this order');
        }
        if (payment.status !== client_1.PaymentStatus.PENDING) {
            throw new common_1.BadRequestException(`Cannot simulate payment. Current status: ${payment.status}`);
        }
        return this.approve(payment.id, {
            transactionId: `SIM-${Date.now()}`,
        });
    }
    async getPaymentWithOrder(paymentId) {
        return this.prisma.payment.findUnique({
            where: { id: paymentId },
            include: {
                order: {
                    include: {
                        items: {
                            include: {
                                product: {
                                    select: { id: true, name: true, slug: true, platform: true, licenseType: true, activationGuide: true },
                                },
                                licenseKey: {
                                    select: { id: true, maskedKey: true, status: true, soldAt: true },
                                },
                            },
                        },
                        invoice: true,
                    },
                },
            },
        });
    }
};
exports.PaymentsService = PaymentsService;
exports.PaymentsService = PaymentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => orders_service_1.OrdersService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        orders_service_1.OrdersService])
], PaymentsService);
//# sourceMappingURL=payments.service.js.map