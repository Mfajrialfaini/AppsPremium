"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TicketsService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
let TicketsService = class TicketsService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createTicket(userId, dto) {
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
    async replyTicket(ticketId, userId, dto, userRoles) {
        const ticket = await this.prisma.supportTicket.findUnique({
            where: { id: ticketId },
        });
        if (!ticket)
            throw new common_1.NotFoundException('Ticket not found');
        const isAdmin = userRoles.includes('ADMIN') || userRoles.includes('SUPER_ADMIN') || userRoles.includes('SUPPORT');
        if (ticket.userId !== userId && !isAdmin) {
            throw new common_1.ForbiddenException('You can only reply to your own tickets');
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
        const newStatus = isAdmin ? (dto.isInternal ? ticket.status : 'WAITING_CUSTOMER') : 'OPEN';
        await this.prisma.supportTicket.update({
            where: { id: ticketId },
            data: {
                status: newStatus,
                updatedAt: new Date(),
            },
        });
        return reply;
    }
    async findCustomerTickets(userId) {
        return this.prisma.supportTicket.findMany({
            where: { userId },
            orderBy: { updatedAt: 'desc' },
            include: {
                order: { select: { orderNumber: true } },
                product: { select: { name: true } },
            },
        });
    }
    async findAllTickets(filters) {
        const { status, priority, keyword } = filters;
        const where = {};
        if (status)
            where.status = status;
        if (priority)
            where.priority = priority;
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
    async getTicketDetail(ticketId, userId, userRoles) {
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
        if (!ticket)
            throw new common_1.NotFoundException('Ticket not found');
        const isAdmin = userRoles.includes('ADMIN') || userRoles.includes('SUPER_ADMIN') || userRoles.includes('SUPPORT');
        if (ticket.userId !== userId && !isAdmin) {
            throw new common_1.ForbiddenException('You can only view your own tickets');
        }
        if (!isAdmin) {
            ticket.replies = ticket.replies.filter(reply => !reply.isInternal);
        }
        return ticket;
    }
    async updateTicketStatus(ticketId, dto) {
        const data = { status: dto.status };
        if (dto.priority)
            data.priority = dto.priority;
        data.updatedAt = new Date();
        return this.prisma.supportTicket.update({
            where: { id: ticketId },
            data,
        });
    }
};
exports.TicketsService = TicketsService;
exports.TicketsService = TicketsService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], TicketsService);
//# sourceMappingURL=tickets.service.js.map