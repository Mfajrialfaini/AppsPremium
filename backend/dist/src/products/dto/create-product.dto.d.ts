import { LicenseType, PlatformType, ProductStatus } from '@prisma/client';
export declare class CreateProductDto {
    name: string;
    slug?: string;
    shortDescription: string;
    description: string;
    price: number;
    compareAtPrice?: number;
    costPrice?: number;
    stock?: number;
    licenseType: LicenseType;
    durationDays?: number;
    platform: PlatformType;
    badge?: string;
    status?: ProductStatus;
    activationGuide?: string;
    legalNote?: string;
    categoryId: string;
    vendorId?: string;
}
