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
exports.OrdersService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const license_keys_service_1 = require("../license-keys/license-keys.service");
const client_1 = require("@prisma/client");
let OrdersService = class OrdersService {
    prisma;
    licenseKeysService;
    constructor(prisma, licenseKeysService) {
        this.prisma = prisma;
        this.licenseKeysService = licenseKeysService;
    }
    generateOrderNumber() {
        const timestamp = Date.now().toString();
        const random = Math.floor(1000 + Math.random() * 9000).toString();
        return `AV-${timestamp}-${random}`;
    }
    async checkout(userId, dto) {
        const cart = await this.prisma.cart.findUnique({
            where: { userId },
            include: {
                items: {
                    include: {
                        product: true,
                    },
                },
            },
        });
        if (!cart || cart.items.length === 0) {
            throw new common_1.BadRequestException('Cart is empty');
        }
        for (const item of cart.items) {
            if (item.product.deletedAt) {
                throw new common_1.BadRequestException(`Product "${item.product.name}" is no longer available`);
            }
            if (item.product.stock < item.quantity) {
                throw new common_1.BadRequestException(`Insufficient stock for "${item.product.name}". Available: ${item.product.stock}, Requested: ${item.quantity}`);
            }
        }
        const orderNumber = this.generateOrderNumber();
        let subtotal = 0;
        const orderItemsData = cart.items.map((item) => {
            const price = Number(item.product.price);
            const itemSubtotal = price * item.quantity;
            subtotal += itemSubtotal;
            return {
                productId: item.productId,
                price,
                quantity: item.quantity,
                subtotal: itemSubtotal,
            };
        });
        let discountTotal = 0;
        let promoCodeId;
        if (dto.promoCode) {
            const promoCode = await this.prisma.promoCode.findUnique({
                where: { code: dto.promoCode },
            });
            if (!promoCode) {
                throw new common_1.BadRequestException('Invalid promo code');
            }
            if (!promoCode.isActive) {
                throw new common_1.BadRequestException('Promo code is no longer active');
            }
            if (promoCode.validFrom && new Date() < promoCode.validFrom) {
                throw new common_1.BadRequestException('Promo code is not yet valid');
            }
            if (promoCode.validUntil && new Date() > promoCode.validUntil) {
                throw new common_1.BadRequestException('Promo code has expired');
            }
            if (promoCode.maxUses && promoCode.usedCount >= promoCode.maxUses) {
                throw new common_1.BadRequestException('Promo code has reached its maximum usage');
            }
            if (promoCode.discountPercent) {
                discountTotal = (subtotal * promoCode.discountPercent) / 100;
            }
            else if (promoCode.discountAmount) {
                discountTotal = Number(promoCode.discountAmount);
            }
            if (discountTotal > subtotal) {
                discountTotal = subtotal;
            }
            promoCodeId = promoCode.id;
        }
        const grandTotal = subtotal - discountTotal;
        const order = await this.prisma.$transaction(async (tx) => {
            const createdOrder = await tx.order.create({
                data: {
                    orderNumber,
                    userId,
                    subtotal,
                    discountTotal,
                    grandTotal,
                    customerName: dto.customerName,
                    customerEmail: dto.customerEmail,
                    customerWhatsapp: dto.customerWhatsapp,
                    promoCodeId,
                    items: {
                        create: orderItemsData,
                    },
                },
                include: {
                    items: {
                        include: {
                            product: {
                                select: { id: true, name: true, slug: true },
                            },
                        },
                    },
                },
            });
            await tx.payment.create({
                data: {
                    orderId: createdOrder.id,
                    amount: grandTotal,
                    method: dto.paymentMethod,
                    status: client_1.PaymentStatus.PENDING,
                },
            });
            for (const item of cart.items) {
                await tx.product.update({
                    where: { id: item.productId },
                    data: {
                        stock: { decrement: item.quantity },
                        soldCount: { increment: item.quantity },
                    },
                });
            }
            if (promoCodeId) {
                await tx.promoCode.update({
                    where: { id: promoCodeId },
                    data: { usedCount: { increment: 1 } },
                });
            }
            await tx.cartItem.deleteMany({
                where: { cartId: cart.id },
            });
            return createdOrder;
        });
        return this.prisma.order.findUnique({
            where: { id: order.id },
            include: {
                items: {
                    include: {
                        product: {
                            select: { id: true, name: true, slug: true },
                        },
                    },
                },
                payment: true,
            },
        });
    }
    async findMyOrders(userId) {
        return this.prisma.order.findMany({
            where: {
                userId,
                deletedAt: null,
            },
            include: {
                items: {
                    include: {
                        product: {
                            select: { id: true, name: true, slug: true },
                        },
                        licenseKey: {
                            select: { id: true, maskedKey: true, status: true },
                        },
                    },
                },
                payment: {
                    select: {
                        id: true,
                        amount: true,
                        method: true,
                        status: true,
                        paidAt: true,
                    },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findById(id, userId) {
        const order = await this.prisma.order.findUnique({
            where: { id },
            include: {
                items: {
                    include: {
                        product: {
                            select: {
                                id: true,
                                name: true,
                                slug: true,
                                platform: true,
                                licenseType: true,
                                activationGuide: true,
                            },
                        },
                        licenseKey: true,
                    },
                },
                payment: true,
                promoCode: {
                    select: {
                        id: true,
                        code: true,
                        discountAmount: true,
                        discountPercent: true,
                    },
                },
            },
        });
        if (!order || order.deletedAt) {
            throw new common_1.NotFoundException('Order not found');
        }
        if (userId && order.userId !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this order');
        }
        return order;
    }
    async findAll(page = 1, limit = 20) {
        const skip = (page - 1) * limit;
        const [orders, total] = await this.prisma.$transaction([
            this.prisma.order.findMany({
                where: { deletedAt: null },
                include: {
                    items: {
                        include: {
                            product: {
                                select: { id: true, name: true, slug: true },
                            },
                        },
                    },
                    payment: {
                        select: {
                            id: true,
                            amount: true,
                            method: true,
                            status: true,
                            paidAt: true,
                        },
                    },
                    user: {
                        select: { id: true, name: true, email: true },
                    },
                },
                orderBy: { createdAt: 'desc' },
                skip,
                take: limit,
            }),
            this.prisma.order.count({
                where: { deletedAt: null },
            }),
        ]);
        return {
            orders,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async updateStatus(id, dto) {
        const order = await this.prisma.order.findUnique({
            where: { id },
        });
        if (!order || order.deletedAt) {
            throw new common_1.NotFoundException('Order not found');
        }
        return this.prisma.order.update({
            where: { id },
            data: { status: dto.status },
            include: {
                items: {
                    include: {
                        product: {
                            select: { id: true, name: true, slug: true },
                        },
                    },
                },
                payment: true,
            },
        });
    }
    async assignLicenseKeys(orderId) {
        const order = await this.prisma.order.findUnique({
            where: { id: orderId },
            include: {
                items: true,
            },
        });
        if (!order) {
            throw new common_1.NotFoundException('Order not found');
        }
        for (const item of order.items) {
            for (let i = 0; i < item.quantity; i++) {
                const availableKey = await this.licenseKeysService.findAvailableForProduct(item.productId);
                if (availableKey) {
                    if (i === 0) {
                        await this.licenseKeysService.assignToOrderItem(availableKey.id, item.id);
                    }
                    else {
                        await this.licenseKeysService.updateStatus(availableKey.id, 'SOLD');
                    }
                }
            }
        }
    }
};
exports.OrdersService = OrdersService;
exports.OrdersService = OrdersService = __decorate([
    (0, common_1.Injectable)(),
    __param(1, (0, common_1.Inject)((0, common_1.forwardRef)(() => license_keys_service_1.LicenseKeysService))),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        license_keys_service_1.LicenseKeysService])
], OrdersService);
//# sourceMappingURL=orders.service.js.map