import { Controller, Get, Post, Body, Patch, Param, Query, UseGuards, Request } from '@nestjs/common';
import { TicketsService } from './tickets.service';
import { CreateTicketDto, ReplyTicketDto, UpdateTicketStatusDto } from './dto/ticket.dto';
import { JwtAuthGuard } from '../common/guards/jwt-auth.guard';
import { RolesGuard } from '../common/guards/roles.guard';
import { Roles } from '../common/decorators/roles.decorator';

@Controller()
@UseGuards(JwtAuthGuard, RolesGuard)
export class TicketsController {
  constructor(private readonly ticketsService: TicketsService) {}

  // --- Customer Endpoints ---

  @Post('tickets')
  createTicket(@Request() req: any, @Body() dto: CreateTicketDto) {
    return this.ticketsService.createTicket(req.user.userId, dto);
  }

  @Post('tickets/:id/reply')
  replyTicket(@Request() req: any, @Param('id') id: string, @Body() dto: ReplyTicketDto) {
    return this.ticketsService.replyTicket(id, req.user.userId, dto, req.user.roles);
  }

  @Get('tickets')
  findMyTickets(@Request() req: any) {
    return this.ticketsService.findCustomerTickets(req.user.userId);
  }

  @Get('tickets/:id')
  getTicketDetail(@Request() req: any, @Param('id') id: string) {
    return this.ticketsService.getTicketDetail(id, req.user.userId, req.user.roles);
  }

  // --- Admin/Support Endpoints ---

  @Get('admin/tickets')
  @Roles('ADMIN', 'SUPER_ADMIN', 'SUPPORT')
  findAllTickets(@Query() query: any) {
    return this.ticketsService.findAllTickets(query);
  }

  @Patch('admin/tickets/:id')
  @Roles('ADMIN', 'SUPER_ADMIN', 'SUPPORT')
  updateTicketStatus(@Param('id') id: string, @Body() dto: UpdateTicketStatusDto) {
    return this.ticketsService.updateTicketStatus(id, dto);
  }
}
