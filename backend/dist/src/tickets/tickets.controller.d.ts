import { TicketsService } from './tickets.service';
import { CreateTicketDto, ReplyTicketDto, UpdateTicketStatusDto } from './dto/ticket.dto';
export declare class TicketsController {
    private readonly ticketsService;
    constructor(ticketsService: TicketsService);
    createTicket(req: any, dto: CreateTicketDto): Promise<{
        replies: {
            id: string;
            createdAt: Date;
            userId: string;
            message: string;
            attachment: string | null;
            isInternal: boolean;
            ticketId: string;
        }[];
    } & {
        id: string;
        status: import("@prisma/client").$Enums.TicketStatus;
        createdAt: Date;
        updatedAt: Date;
        category: import("@prisma/client").$Enums.TicketCategory;
        productId: string | null;
        userId: string;
        subject: string;
        priority: import("@prisma/client").$Enums.TicketPriority;
        orderId: string | null;
    }>;
    replyTicket(req: any, id: string, dto: ReplyTicketDto): Promise<{
        user: {
            id: string;
            name: string;
            userRoles: ({
                role: {
                    id: string;
                    name: string;
                    description: string | null;
                };
            } & {
                id: string;
                roleId: string;
                userId: string;
            })[];
        };
    } & {
        id: string;
        createdAt: Date;
        userId: string;
        message: string;
        attachment: string | null;
        isInternal: boolean;
        ticketId: string;
    }>;
    findMyTickets(req: any): Promise<({
        product: {
            name: string;
        } | null;
        order: {
            orderNumber: string;
        } | null;
    } & {
        id: string;
        status: import("@prisma/client").$Enums.TicketStatus;
        createdAt: Date;
        updatedAt: Date;
        category: import("@prisma/client").$Enums.TicketCategory;
        productId: string | null;
        userId: string;
        subject: string;
        priority: import("@prisma/client").$Enums.TicketPriority;
        orderId: string | null;
    })[]>;
    getTicketDetail(req: any, id: string): Promise<{
        user: {
            name: string;
            email: string;
        };
        product: {
            name: string;
        } | null;
        order: {
            createdAt: Date;
            orderNumber: string;
        } | null;
        replies: ({
            user: {
                id: string;
                name: string;
                userRoles: ({
                    role: {
                        id: string;
                        name: string;
                        description: string | null;
                    };
                } & {
                    id: string;
                    roleId: string;
                    userId: string;
                })[];
            };
        } & {
            id: string;
            createdAt: Date;
            userId: string;
            message: string;
            attachment: string | null;
            isInternal: boolean;
            ticketId: string;
        })[];
    } & {
        id: string;
        status: import("@prisma/client").$Enums.TicketStatus;
        createdAt: Date;
        updatedAt: Date;
        category: import("@prisma/client").$Enums.TicketCategory;
        productId: string | null;
        userId: string;
        subject: string;
        priority: import("@prisma/client").$Enums.TicketPriority;
        orderId: string | null;
    }>;
    findAllTickets(query: any): Promise<{
        data: ({
            user: {
                name: string;
                email: string;
            };
            order: {
                orderNumber: string;
            } | null;
        } & {
            id: string;
            status: import("@prisma/client").$Enums.TicketStatus;
            createdAt: Date;
            updatedAt: Date;
            category: import("@prisma/client").$Enums.TicketCategory;
            productId: string | null;
            userId: string;
            subject: string;
            priority: import("@prisma/client").$Enums.TicketPriority;
            orderId: string | null;
        })[];
    }>;
    updateTicketStatus(id: string, dto: UpdateTicketStatusDto): Promise<{
        id: string;
        status: import("@prisma/client").$Enums.TicketStatus;
        createdAt: Date;
        updatedAt: Date;
        category: import("@prisma/client").$Enums.TicketCategory;
        productId: string | null;
        userId: string;
        subject: string;
        priority: import("@prisma/client").$Enums.TicketPriority;
        orderId: string | null;
    }>;
}
