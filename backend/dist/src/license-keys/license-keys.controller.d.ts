import { LicenseKeysService } from './license-keys.service';
import { CreateLicenseKeyDto } from './dto/create-license-key.dto';
import { BulkCreateLicenseKeyDto } from './dto/bulk-create-license-key.dto';
import { LicenseStatus } from '@prisma/client';
export declare class LicenseKeysController {
    private readonly licenseKeysService;
    constructor(licenseKeysService: LicenseKeysService);
    create(dto: CreateLicenseKeyDto): Promise<{
        product: {
            id: string;
            name: string;
            slug: string;
        };
    } & {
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
    }>;
    bulkCreate(dto: BulkCreateLicenseKeyDto): Promise<{
        count: number;
        productId: string;
    }>;
    findByProduct(productId: string): Promise<({
        product: {
            id: string;
            name: string;
            slug: string;
        };
    } & {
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
    })[]>;
    findMyLicenses(user: {
        id: string;
    }): Promise<({
        product: {
            id: string;
            name: string;
            slug: string;
            licenseType: import("@prisma/client").$Enums.LicenseType;
            platform: import("@prisma/client").$Enums.PlatformType;
            activationGuide: string | null;
            images: {
                url: string;
            }[];
        };
        orderItem: {
            id: string;
            order: {
                id: string;
                status: import("@prisma/client").$Enums.OrderStatus;
                createdAt: Date;
                orderNumber: string;
            };
            orderId: string;
        } | null;
    } & {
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
    })[]>;
    updateStatus(id: string, status: LicenseStatus): Promise<{
        product: {
            id: string;
            name: string;
            slug: string;
        };
    } & {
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
    }>;
    revealKey(id: string, user: {
        id: string;
    }): Promise<{
        id: string;
        keyValue: string;
        maskedKey: string;
        status: import("@prisma/client").$Enums.LicenseStatus;
        expiredAt: Date | null;
        soldAt: Date | null;
        product: {
            id: string;
            name: string;
            slug: string;
            activationGuide: string | null;
        };
    }>;
}
