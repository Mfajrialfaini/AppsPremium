import { PrismaService } from '../prisma/prisma.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';
export declare class VendorsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    findAll(): Promise<({
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
        websiteUrl: string | null;
    })[]>;
    findById(id: string): Promise<{
        _count: {
            products: number;
        };
    } & {
        id: string;
        name: string;
        description: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
        websiteUrl: string | null;
    }>;
    create(dto: CreateVendorDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
        websiteUrl: string | null;
    }>;
    update(id: string, dto: UpdateVendorDto): Promise<{
        id: string;
        name: string;
        description: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
        websiteUrl: string | null;
    }>;
    delete(id: string): Promise<{
        id: string;
        name: string;
        description: string | null;
        email: string | null;
        createdAt: Date;
        updatedAt: Date;
        websiteUrl: string | null;
    }>;
}
