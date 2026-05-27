import { LicenseType, PlatformType, ProductStatus } from '@prisma/client';
export declare class ProductFilterDto {
    keyword?: string;
    category?: string;
    minPrice?: number;
    maxPrice?: number;
    rating?: number;
    platform?: PlatformType;
    licenseType?: LicenseType;
    badge?: string;
    status?: ProductStatus;
    sortBy?: 'latest' | 'price_low' | 'price_high' | 'popular' | 'rating';
    page?: number;
    limit?: number;
}
