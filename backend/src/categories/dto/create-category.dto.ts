import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsNotEmpty, IsOptional, IsString } from 'class-validator';

export class CreateCategoryDto {
  @ApiProperty({ example: 'Productivity Tools' })
  @IsString()
  @IsNotEmpty()
  name: string;

  @ApiProperty({
    example: 'productivity-tools',
    description: 'URL-friendly slug. Will be auto-generated from name if not provided.',
  })
  @IsString()
  @IsOptional()
  slug?: string;

  @ApiPropertyOptional({ example: 'Software tools to boost your productivity' })
  @IsString()
  @IsOptional()
  description?: string;
}
