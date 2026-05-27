import { IsString, IsNotEmpty, IsOptional, IsEnum } from 'class-validator';
import { TicketCategory, TicketPriority } from '@prisma/client';

export class CreateTicketDto {
  @IsString()
  @IsNotEmpty()
  subject: string;

  @IsEnum(TicketCategory)
  @IsNotEmpty()
  category: TicketCategory;

  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsOptional()
  orderId?: string;

  @IsString()
  @IsOptional()
  productId?: string;

  @IsEnum(TicketPriority)
  @IsOptional()
  priority?: TicketPriority;
}

export class ReplyTicketDto {
  @IsString()
  @IsNotEmpty()
  message: string;

  @IsString()
  @IsOptional()
  attachment?: string;

  @IsOptional()
  isInternal?: boolean;
}

export class UpdateTicketStatusDto {
  @IsString()
  @IsNotEmpty()
  status: any; // TicketStatus

  @IsOptional()
  priority?: any; // TicketPriority
}
