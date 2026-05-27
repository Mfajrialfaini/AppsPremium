import { ApiProperty } from '@nestjs/swagger';
import { IsNotEmpty, IsString, IsArray, ArrayMinSize } from 'class-validator';

export class BulkCreateLicenseKeyDto {
  @ApiProperty({ description: 'Product ID to associate the license keys with' })
  @IsNotEmpty()
  @IsString()
  productId: string;

  @ApiProperty({
    description: 'Array of license key values',
    type: [String],
    example: ['KEY-001', 'KEY-002', 'KEY-003'],
  })
  @IsArray()
  @ArrayMinSize(1)
  @IsString({ each: true })
  keys: string[];
}
