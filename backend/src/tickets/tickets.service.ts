import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateTicketDto, ReplyTicketDto, UpdateTicketStatusDto } from './dto/ticket.dto';

@Injectable()
export class TicketsService {
  constructor(private prisma: PrismaService) {}

  async createTicket(userId: string, dto: CreateTicketDto) {
    const { subject, category, message, orderId, productId, priority } = dto;
    
    return this.prisma.supportTicket.create({
      data: {
        userId,
        subject,
        category,
        priority: priority || 'MEDIUM',
        orderId,
        productId,
        replies: {
          create: {
            userId,
            message,
          },
        },
      },
      include: {
        replies: true,
      },
    });
  }

  async replyTicket(ticketId: string, userId: string, dto: ReplyTicketDto, userRoles: string[]) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) throw new NotFoundException('Ticket not found');

    const isAdmin = userRoles.includes('ADMIN') || userRoles.includes('SUPER_ADMIN') || userRoles.includes('SUPPORT');
    if (ticket.userId !== userId && !isAdmin) {
      throw new ForbiddenException('You can only reply to your own tickets');
    }

    const reply = await this.prisma.ticketReply.create({
      data: {
        ticketId,
        userId,
        message: dto.message,
        attachment: dto.attachment,
        isInternal: isAdmin ? dto.isInternal || false : false,
      },
      include: {
        user: {
          select: { id: true, name: true, userRoles: { include: { role: true } } },
        },
      },
    });

    // Update ticket status
    const newStatus = isAdmin ? (dto.isInternal ? ticket.status : 'WAITING_CUSTOMER') : 'OPEN';
    
    await this.prisma.supportTicket.update({
      where: { id: ticketId },
      data: { 
        status: newStatus as any,
        updatedAt: new Date(),
      },
    });

    return reply;
  }

  async findCustomerTickets(userId: string) {
    return this.prisma.supportTicket.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      include: {
        order: { select: { orderNumber: true } },
        product: { select: { name: true } },
      },
    });
  }

  async findAllTickets(filters: any) {
    const { status, priority, keyword } = filters;
    const where: any = {};

    if (status) where.status = status;
    if (priority) where.priority = priority;
    if (keyword) {
      where.OR = [
        { subject: { contains: keyword } },
        { user: { name: { contains: keyword } } },
        { user: { email: { contains: keyword } } },
      ];
    }

    const tickets = await this.prisma.supportTicket.findMany({
      where,
      orderBy: { updatedAt: 'desc' },
      include: {
        user: { select: { name: true, email: true } },
        order: { select: { orderNumber: true } },
      },
    });

    return { data: tickets };
  }

  async getTicketDetail(ticketId: string, userId: string, userRoles: string[]) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id: ticketId },
      include: {
        user: { select: { name: true, email: true } },
        order: { select: { orderNumber: true, createdAt: true } },
        product: { select: { name: true } },
        replies: {
          include: {
            user: { select: { id: true, name: true, userRoles: { include: { role: true } } } },
          },
          orderBy: { createdAt: 'asc' },
        },
      },
    });

    if (!ticket) throw new NotFoundException('Ticket not found');

    const isAdmin = userRoles.includes('ADMIN') || userRoles.includes('SUPER_ADMIN') || userRoles.includes('SUPPORT');
    if (ticket.userId !== userId && !isAdmin) {
      throw new ForbiddenException('You can only view your own tickets');
    }

    // Filter out internal replies if not admin
    if (!isAdmin) {
      ticket.replies = ticket.replies.filter(reply => !reply.isInternal);
    }

    return ticket;
  }

  async updateTicketStatus(ticketId: string, dto: UpdateTicketStatusDto) {
    const data: any = { status: dto.status };
    if (dto.priority) data.priority = dto.priority;
    data.updatedAt = new Date();

    return this.prisma.supportTicket.update({
      where: { id: ticketId },
      data,
    });
  }
}
