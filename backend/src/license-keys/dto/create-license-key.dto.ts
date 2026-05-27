import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString, IsDateString } from 'class-validator';

export class CreateLicenseKeyDto {
  @ApiProperty({ description: 'Product ID to associate the license key with' })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({ description: 'The license key value' })
  @IsNotEmpty()
  @IsString()
  keyValue: string;

  @ApiPropertyOptional({ description: 'Optional notes about the license key' })
  @IsOptional()
  @IsString()
  notes?: string;

  @ApiPropertyOptional({ description: 'Expiration date of the license key' })
  @IsOptional()
  @IsDateString()
  expiredAt?: string;
}
