import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsInt, IsNumber, IsOptional, IsString, Min } from 'class-validator';
import { Type } from 'class-transformer';
import { LicenseType, PlatformType, ProductStatus } from '@prisma/client';

export class ProductFilterDto {
  @ApiPropertyOptional({ example: 'office', description: 'Search keyword for name and description' })
  @IsString()
  @IsOptional()
  keyword?: string;

  @ApiPropertyOptional({ example: 'productivity-tools', description: 'Category slug' })
  @IsString()
  @IsOptional()
  category?: string;

  @ApiPropertyOptional({ example: 0, description: 'Minimum price' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  minPrice?: number;

  @ApiPropertyOptional({ example: 1000000, description: 'Maximum price' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  maxPrice?: number;

  @ApiPropertyOptional({ example: 4, description: 'Minimum rating' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  rating?: number;

  @ApiPropertyOptional({ enum: PlatformType, description: 'Platform filter' })
  @IsEnum(PlatformType)
  @IsOptional()
  platform?: PlatformType;

  @ApiPropertyOptional({ enum: LicenseType, description: 'License type filter' })
  @IsEnum(LicenseType)
  @IsOptional()
  licenseType?: LicenseType;

  @ApiPropertyOptional({ example: 'featured', description: 'Badge filter' })
  @IsString()
  @IsOptional()
  badge?: string;

  @ApiPropertyOptional({ enum: ProductStatus, description: 'Status filter' })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({
    example: 'latest',
    description: 'Sort by',
    enum: ['latest', 'price_low', 'price_high', 'popular', 'rating'],
    default: 'latest',
  })
  @IsString()
  @IsOptional()
  sortBy?: 'latest' | 'price_low' | 'price_high' | 'popular' | 'rating';

  @ApiPropertyOptional({ example: 1, description: 'Page number', default: 1 })
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @IsOptional()
  page?: number;

  @ApiPropertyOptional({ example: 12, description: 'Items per page', default: 12 })
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @IsOptional()
  limit?: number;
}
