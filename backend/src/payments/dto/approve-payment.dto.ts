import { ApiPropertyOptional } from '@nestjs/swagger';
import { IsOptional, IsString } from 'class-validator';

export class ApprovePaymentDto {
  @ApiPropertyOptional({ description: 'External transaction ID from payment gateway' })
  @IsOptional()
  @IsString()
  transactionId?: string;
}
