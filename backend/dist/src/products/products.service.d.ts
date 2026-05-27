import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { ProductFilterDto } from './dto/product-filter.dto';
export declare class ProductsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(filters: ProductFilterDto): Promise<{
        data: ({
            category: {
                id: string;
                name: string;
                description: string | null;
                createdAt: Date;
                updatedAt: Date;
                slug: string;
            };
            vendor: {
                id: string;
                name: string;
                description: string | null;
                email: string | null;
                createdAt: Date;
                updatedAt: Date;
                websiteUrl: string | null;
            } | null;
            images: {
                url: string;
                id: string;
                createdAt: Date;
                productId: string;
                isPrimary: boolean;
            }[];
        } & {
            id: string;
            name: string;
            description: string;
            status: import("@prisma/client").$Enums.ProductStatus;
            createdAt: Date;
            updatedAt: Date;
            deletedAt: Date | null;
            slug: string;
            shortDescription: string;
            price: Prisma.Decimal;
            compareAtPrice: Prisma.Decimal | null;
            costPrice: Prisma.Decimal | null;
            stock: number;
            soldCount: number;
            ratingAverage: number;
            ratingCount: number;
            licenseType: import("@prisma/client").$Enums.LicenseType;
            durationDays: number | null;
            platform: import("@prisma/client").$Enums.PlatformType;
            badge: string | null;
            activationGuide: string | null;
            legalNote: string | null;
            categoryId: string;
            vendorId: string | null;
        })[];
        meta: {
            total: number;
            page: number;
            limit: number;
            totalPages: number;
        };
    }>;
    findBySlug(slug: string): Promise<{
        reviews: ({
            user: {
                id: string;
                name: string;
            };
        } & {
            id: string;
            createdAt: Date;
            updatedAt: Date;
            productId: string;
            userId: string;
            rating: number;
            comment: string | null;
        })[];
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
        images: {
            url: string;
            id: string;
            createdAt: Date;
            productId: string;
            isPrimary: boolean;
        }[];
        faqs: {
            id: string;
            createdAt: Date;
            productId: string;
            question: string;
            answer: string;
        }[];
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    findFeatured(): Promise<({
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
        images: {
            url: string;
            id: string;
            createdAt: Date;
            productId: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    })[]>;
    findBestSellers(): Promise<({
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
        images: {
            url: string;
            id: string;
            createdAt: Date;
            productId: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    })[]>;
    findByCategory(categorySlug: string): Promise<({
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
        images: {
            url: string;
            id: string;
            createdAt: Date;
            productId: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    })[]>;
    findRelated(productId: string): Promise<({
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
        images: {
            url: string;
            id: string;
            createdAt: Date;
            productId: string;
            isPrimary: boolean;
        }[];
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    })[]>;
    create(dto: CreateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    update(id: string, dto: UpdateProductDto): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    remove(id: string): Promise<{
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    publish(id: string): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    archive(id: string): Promise<{
        category: {
            id: string;
            name: string;
            description: string | null;
            createdAt: Date;
            updatedAt: Date;
            slug: string;
        };
        vendor: {
            id: string;
            name: string;
            description: string | null;
            email: string | null;
            createdAt: Date;
            updatedAt: Date;
            websiteUrl: string | null;
        } | null;
    } & {
        id: string;
        name: string;
        description: string;
        status: import("@prisma/client").$Enums.ProductStatus;
        createdAt: Date;
        updatedAt: Date;
        deletedAt: Date | null;
        slug: string;
        shortDescription: string;
        price: Prisma.Decimal;
        compareAtPrice: Prisma.Decimal | null;
        costPrice: Prisma.Decimal | null;
        stock: number;
        soldCount: number;
        ratingAverage: number;
        ratingCount: number;
        licenseType: import("@prisma/client").$Enums.LicenseType;
        durationDays: number | null;
        platform: import("@prisma/client").$Enums.PlatformType;
        badge: string | null;
        activationGuide: string | null;
        legalNote: string | null;
        categoryId: string;
        vendorId: string | null;
    }>;
    private generateSlug;
}
