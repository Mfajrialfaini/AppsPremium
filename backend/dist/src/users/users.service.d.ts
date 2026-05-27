import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
declare const userWithRoles: {
    include: {
        userRoles: {
            include: {
                role: true;
            };
        };
    };
};
export type UserWithRoles = Prisma.UserGetPayload<typeof userWithRoles>;
export declare class UsersService {
    private prisma;
    constructor(prisma: PrismaService);
    findByEmail(email: string): Promise<UserWithRoles | null>;
    findById(id: string): Promise<UserWithRoles | null>;
    create(data: {
        email: string;
        name: string;
        password: string;
        phone?: string;
    }, roleName?: string): Promise<UserWithRoles>;
}
export {};
