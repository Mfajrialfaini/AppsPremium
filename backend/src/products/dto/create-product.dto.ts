import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDecimal,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Min,
} from 'class-validator';
import { Type } from 'class-transformer';
import { LicenseType, PlatformType, ProductStatus } from '@prisma/client';

export class CreateProductDto {
  @ApiProperty({ example: 'Microsoft Office 365' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'microsoft-office-365',
    description: 'URL-friendly slug. Will be auto-generated from name if not provided.',
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiProperty({ example: 'Professional productivity suite' })
  @IsString()
  @IsNotEmpty()
  shortDescription: string;

  @ApiProperty({ example: 'Full description of the product with all features...' })
  @IsString()
  @IsNotEmpty()
  description: string;

  @ApiProperty({ example: 299000, description: 'Price in smallest currency unit' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  price: number;

  @ApiPropertyOptional({ example: 499000, description: 'Original price for comparison' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  compareAtPrice?: number;

  @ApiPropertyOptional({ example: 150000, description: 'Cost price' })
  @IsNumber()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  costPrice?: number;

  @ApiPropertyOptional({ example: 100, description: 'Stock quantity', default: 0 })
  @IsInt()
  @Type(() => Number)
  @Min(0)
  @IsOptional()
  stock?: number;

  @ApiProperty({ enum: LicenseType, example: LicenseType.YEARLY })
  @IsEnum(LicenseType)
  licenseType: LicenseType;

  @ApiPropertyOptional({ example: 365, description: 'Duration in days, null for lifetime' })
  @IsInt()
  @Type(() => Number)
  @Min(1)
  @IsOptional()
  durationDays?: number;

  @ApiProperty({ enum: PlatformType, example: PlatformType.WINDOWS })
  @IsEnum(PlatformType)
  platform: PlatformType;

  @ApiPropertyOptional({ example: 'featured', description: 'Product badge (e.g. featured, best-seller)' })
  @IsString()
  @IsOptional()
  badge?: string;

  @ApiPropertyOptional({ enum: ProductStatus, example: ProductStatus.DRAFT, default: ProductStatus.DRAFT })
  @IsEnum(ProductStatus)
  @IsOptional()
  status?: ProductStatus;

  @ApiPropertyOptional({ example: 'Step 1: Download installer...' })
  @IsString()
  @IsOptional()
  activationGuide?: string;

  @ApiPropertyOptional({ example: 'This license is for personal use only.' })
  @IsString()
  @IsOptional()
  legalNote?: string;

  @ApiProperty({ example: 'clxxxxxxxxxxxxxxxx', description: 'Category ID' })
  @IsString()
  @IsNotEmpty()
  categoryId: string;

  @ApiPropertyOptional({ example: 'clxxxxxxxxxxxxxxxx', description: 'Vendor ID' })
  @IsString()
  @IsOptional()
  vendorId?: string;
}
