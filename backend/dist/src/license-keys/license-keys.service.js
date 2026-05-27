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
exports.LicenseKeysService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let LicenseKeysService = class LicenseKeysService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    generateMaskedKey(keyValue) {
        if (keyValue.length <= 4) {
            return keyValue.padEnd(8, '*');
        }
        const visible = keyValue.slice(-4);
        const masked = keyValue.slice(0, -4).replace(/[A-Za-z0-9]/g, '*');
        return masked + visible;
    }
    async create(dto) {
        const product = await this.prisma.product.findUnique({
            where: { id: dto.productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        const existing = await this.prisma.licenseKey.findUnique({
            where: { keyValue: dto.keyValue },
        });
        if (existing) {
            throw new common_1.BadRequestException('This license key already exists');
        }
        const maskedKey = this.generateMaskedKey(dto.keyValue);
        const licenseKey = await this.prisma.licenseKey.create({
            data: {
                productId: dto.productId,
                keyValue: dto.keyValue,
                maskedKey,
                notes: dto.notes,
                expiredAt: dto.expiredAt ? new Date(dto.expiredAt) : undefined,
            },
            include: {
                product: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });
        await this.prisma.product.update({
            where: { id: dto.productId },
            data: { stock: { increment: 1 } },
        });
        return licenseKey;
    }
    async bulkCreate(dto) {
        const product = await this.prisma.product.findUnique({
            where: { id: dto.productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        const data = dto.keys.map((key) => ({
            productId: dto.productId,
            keyValue: key,
            maskedKey: this.generateMaskedKey(key),
        }));
        const result = await this.prisma.$transaction(async (tx) => {
            const created = await tx.licenseKey.createMany({
                data,
                skipDuplicates: true,
            });
            await tx.product.update({
                where: { id: dto.productId },
                data: { stock: { increment: created.count } },
            });
            return created;
        });
        return { count: result.count, productId: dto.productId };
    }
    async findByProduct(productId) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
        });
        if (!product) {
            throw new common_1.NotFoundException('Product not found');
        }
        return this.prisma.licenseKey.findMany({
            where: {
                productId,
                deletedAt: null,
            },
            include: {
                product: {
                    select: { id: true, name: true, slug: true },
                },
            },
            orderBy: { createdAt: 'desc' },
        });
    }
    async findMyLicenses(userId) {
        return this.prisma.licenseKey.findMany({
            where: {
                status: client_1.LicenseStatus.SOLD,
                deletedAt: null,
                orderItem: {
                    order: {
                        userId,
                    },
                },
            },
            include: {
                product: {
                    select: {
                        id: true,
                        name: true,
                        slug: true,
                        platform: true,
                        licenseType: true,
                        activationGuide: true,
                        images: {
                            where: { isPrimary: true },
                            take: 1,
                            select: { url: true },
                        },
                    },
                },
                orderItem: {
                    select: {
                        id: true,
                        orderId: true,
                        order: {
                            select: { id: true, orderNumber: true, status: true, createdAt: true },
                        },
                    },
                },
            },
            orderBy: { soldAt: 'desc' },
        });
    }
    async revealKey(licenseKeyId, userId) {
        const licenseKey = await this.prisma.licenseKey.findUnique({
            where: { id: licenseKeyId },
            include: {
                orderItem: {
                    include: {
                        order: {
                            select: { userId: true },
                        },
                    },
                },
                product: {
                    select: { id: true, name: true, slug: true, activationGuide: true },
                },
            },
        });
        if (!licenseKey) {
            throw new common_1.NotFoundException('License key not found');
        }
        if (!licenseKey.orderItem || licenseKey.orderItem.order.userId !== userId) {
            throw new common_1.ForbiddenException('You do not have access to this license key');
        }
        await this.prisma.auditLog.create({
            data: {
                userId,
                action: 'LICENSE_KEY_REVEALED',
                entity: 'LicenseKey',
                entityId: licenseKeyId,
                details: `User revealed full license key for product ${licenseKey.product.name}`,
            },
        });
        return {
            id: licenseKey.id,
            keyValue: licenseKey.keyValue,
            maskedKey: licenseKey.maskedKey,
            status: licenseKey.status,
            expiredAt: licenseKey.expiredAt,
            soldAt: licenseKey.soldAt,
            product: licenseKey.product,
        };
    }
    async updateStatus(id, status) {
        const licenseKey = await this.prisma.licenseKey.findUnique({
            where: { id },
        });
        if (!licenseKey) {
            throw new common_1.NotFoundException('License key not found');
        }
        return this.prisma.licenseKey.update({
            where: { id },
            data: { status },
            include: {
                product: {
                    select: { id: true, name: true, slug: true },
                },
            },
        });
    }
    async assignToOrderItem(keyId, orderItemId) {
        return this.prisma.licenseKey.update({
            where: { id: keyId },
            data: {
                orderItemId,
                status: client_1.LicenseStatus.SOLD,
                soldAt: new Date(),
            },
        });
    }
    async findAvailableForProduct(productId) {
        return this.prisma.licenseKey.findFirst({
            where: {
                productId,
                status: client_1.LicenseStatus.AVAILABLE,
                deletedAt: null,
            },
            orderBy: { createdAt: 'asc' },
        });
    }
};
exports.LicenseKeysService = LicenseKeysService;
exports.LicenseKeysService = LicenseKeysService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], LicenseKeysService);
//# sourceMappingURL=license-keys.service.js.map