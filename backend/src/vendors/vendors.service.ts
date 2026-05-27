import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateVendorDto } from './dto/create-vendor.dto';
import { UpdateVendorDto } from './dto/update-vendor.dto';

@Injectable()
export class VendorsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.vendor.findMany({
      orderBy: { name: 'asc' },
      include: {
        _count: { select: { products: true } },
      },
    });
  }

  async findById(id: string) {
    const vendor = await this.prisma.vendor.findUnique({
      where: { id },
      include: {
        _count: { select: { products: true } },
      },
    });

    if (!vendor) {
      throw new NotFoundException(`Vendor with ID "${id}" not found`);
    }

    return vendor;
  }

  async create(dto: CreateVendorDto) {
    return this.prisma.vendor.create({
      data: {
        name: dto.name,
        description: dto.description,
        websiteUrl: dto.websiteUrl,
        email: dto.email,
      },
    });
  }

  async update(id: string, dto: UpdateVendorDto) {
    await this.findById(id);

    return this.prisma.vendor.update({
      where: { id },
      data: {
        ...dto,
      },
    });
  }

  async delete(id: string) {
    await this.findById(id);

    return this.prisma.vendor.delete({
      where: { id },
    });
  }
}
