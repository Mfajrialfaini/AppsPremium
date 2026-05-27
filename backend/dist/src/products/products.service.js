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
exports.ProductsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const client_1 = require("@prisma/client");
let ProductsService = class ProductsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async findAll(filters) {
        const page = filters.page || 1;
        const limit = filters.limit || 12;
        const skip = (page - 1) * limit;
        const where = {
            deletedAt: null,
        };
        if (filters.keyword) {
            where.OR = [
                { name: { contains: filters.keyword } },
                { description: { contains: filters.keyword } },
                { shortDescription: { contains: filters.keyword } },
            ];
        }
        if (filters.category) {
            where.category = { slug: filters.category };
        }
        if (filters.minPrice !== undefined || filters.maxPrice !== undefined) {
            where.price = {};
            if (filters.minPrice !== undefined) {
                where.price.gte = filters.minPrice;
            }
            if (filters.maxPrice !== undefined) {
                where.price.lte = filters.maxPrice;
            }
        }
        if (filters.rating !== undefined) {
            where.ratingAverage = { gte: filters.rating };
        }
        if (filters.platform) {
            where.platform = filters.platform;
        }
        if (filters.licenseType) {
            where.licenseType = filters.licenseType;
        }
        if (filters.badge) {
            where.badge = filters.badge;
        }
        if (filters.status) {
            where.status = filters.status;
        }
        let orderBy;
        switch (filters.sortBy) {
            case 'price_low':
                orderBy = { price: 'asc' };
                break;
            case 'price_high':
                orderBy = { price: 'desc' };
                break;
            case 'popular':
                orderBy = { soldCount: 'desc' };
                break;
            case 'rating':
                orderBy = { ratingAverage: 'desc' };
                break;
            case 'latest':
            default:
                orderBy = { createdAt: 'desc' };
                break;
        }
        const [data, total] = await Promise.all([
            this.prisma.product.findMany({
                where,
                orderBy,
                skip,
                take: limit,
                include: {
                    category: true,
                    vendor: true,
                    images: {
                        where: { isPrimary: true },
                        take: 1,
                    },
                },
            }),
            this.prisma.product.count({ where }),
        ]);
        return {
            data,
            meta: {
                total,
                page,
                limit,
                totalPages: Math.ceil(total / limit),
            },
        };
    }
    async findBySlug(slug) {
        const product = await this.prisma.product.findUnique({
            where: { slug, deletedAt: null },
            include: {
                category: true,
                vendor: true,
                images: { orderBy: { isPrimary: 'desc' } },
                faqs: { orderBy: { createdAt: 'asc' } },
                reviews: {
                    include: {
                        user: {
                            select: { id: true, name: true },
                        },
                    },
                    orderBy: { createdAt: 'desc' },
                    take: 10,
                },
            },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with slug "${slug}" not found`);
        }
        return product;
    }
    async findFeatured() {
        return this.prisma.product.findMany({
            where: {
                deletedAt: null,
                status: client_1.ProductStatus.PUBLISHED,
                OR: [
                    { badge: 'featured' },
                    { ratingAverage: { gte: 4.5 } },
                ],
            },
            orderBy: { ratingAverage: 'desc' },
            take: 8,
            include: {
                category: true,
                vendor: true,
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
            },
        });
    }
    async findBestSellers() {
        return this.prisma.product.findMany({
            where: {
                deletedAt: null,
                status: client_1.ProductStatus.PUBLISHED,
            },
            orderBy: { soldCount: 'desc' },
            take: 10,
            include: {
                category: true,
                vendor: true,
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
            },
        });
    }
    async findByCategory(categorySlug) {
        const category = await this.prisma.category.findUnique({
            where: { slug: categorySlug },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with slug "${categorySlug}" not found`);
        }
        return this.prisma.product.findMany({
            where: {
                categoryId: category.id,
                deletedAt: null,
                status: client_1.ProductStatus.PUBLISHED,
            },
            orderBy: { createdAt: 'desc' },
            include: {
                category: true,
                vendor: true,
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
            },
        });
    }
    async findRelated(productId) {
        const product = await this.prisma.product.findUnique({
            where: { id: productId },
            select: { categoryId: true },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${productId}" not found`);
        }
        return this.prisma.product.findMany({
            where: {
                categoryId: product.categoryId,
                id: { not: productId },
                deletedAt: null,
                status: client_1.ProductStatus.PUBLISHED,
            },
            orderBy: { soldCount: 'desc' },
            take: 4,
            include: {
                category: true,
                vendor: true,
                images: {
                    where: { isPrimary: true },
                    take: 1,
                },
            },
        });
    }
    async create(dto) {
        const slug = dto.slug || this.generateSlug(dto.name);
        const existing = await this.prisma.product.findUnique({
            where: { slug },
        });
        if (existing) {
            throw new common_1.ConflictException(`Product with slug "${slug}" already exists`);
        }
        const category = await this.prisma.category.findUnique({
            where: { id: dto.categoryId },
        });
        if (!category) {
            throw new common_1.NotFoundException(`Category with ID "${dto.categoryId}" not found`);
        }
        if (dto.vendorId) {
            const vendor = await this.prisma.vendor.findUnique({
                where: { id: dto.vendorId },
            });
            if (!vendor) {
                throw new common_1.NotFoundException(`Vendor with ID "${dto.vendorId}" not found`);
            }
        }
        return this.prisma.product.create({
            data: {
                name: dto.name,
                slug,
                shortDescription: dto.shortDescription,
                description: dto.description,
                price: dto.price,
                compareAtPrice: dto.compareAtPrice,
                costPrice: dto.costPrice,
                stock: dto.stock ?? 0,
                licenseType: dto.licenseType,
                durationDays: dto.durationDays,
                platform: dto.platform,
                badge: dto.badge,
                status: dto.status ?? client_1.ProductStatus.DRAFT,
                activationGuide: dto.activationGuide,
                legalNote: dto.legalNote,
                categoryId: dto.categoryId,
                vendorId: dto.vendorId,
            },
            include: {
                category: true,
                vendor: true,
            },
        });
    }
    async update(id, dto) {
        const product = await this.prisma.product.findUnique({
            where: { id, deletedAt: null },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        if (dto.slug && dto.slug !== product.slug) {
            const existing = await this.prisma.product.findUnique({
                where: { slug: dto.slug },
            });
            if (existing) {
                throw new common_1.ConflictException(`Product with slug "${dto.slug}" already exists`);
            }
        }
        if (dto.categoryId) {
            const category = await this.prisma.category.findUnique({
                where: { id: dto.categoryId },
            });
            if (!category) {
                throw new common_1.NotFoundException(`Category with ID "${dto.categoryId}" not found`);
            }
        }
        if (dto.vendorId) {
            const vendor = await this.prisma.vendor.findUnique({
                where: { id: dto.vendorId },
            });
            if (!vendor) {
                throw new common_1.NotFoundException(`Vendor with ID "${dto.vendorId}" not found`);
            }
        }
        return this.prisma.product.update({
            where: { id },
            data: {
                ...dto,
            },
            include: {
                category: true,
                vendor: true,
            },
        });
    }
    async remove(id) {
        const product = await this.prisma.product.findUnique({
            where: { id, deletedAt: null },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        return this.prisma.product.update({
            where: { id },
            data: { deletedAt: new Date() },
        });
    }
    async publish(id) {
        const product = await this.prisma.product.findUnique({
            where: { id, deletedAt: null },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        return this.prisma.product.update({
            where: { id },
            data: { status: client_1.ProductStatus.PUBLISHED },
            include: {
                category: true,
                vendor: true,
            },
        });
    }
    async archive(id) {
        const product = await this.prisma.product.findUnique({
            where: { id, deletedAt: null },
        });
        if (!product) {
            throw new common_1.NotFoundException(`Product with ID "${id}" not found`);
        }
        return this.prisma.product.update({
            where: { id },
            data: { status: client_1.ProductStatus.ARCHIVED },
            include: {
                category: true,
                vendor: true,
            },
        });
    }
    generateSlug(name) {
        return name
            .toLowerCase()
            .trim()
            .replace(/[^\w\s-]/g, '')
            .replace(/[\s_]+/g, '-')
            .replace(/^-+|-+$/g, '');
    }
};
exports.ProductsService = ProductsService;
exports.ProductsService = ProductsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], ProductsService);
//# sourceMappingURL=products.service.js.map