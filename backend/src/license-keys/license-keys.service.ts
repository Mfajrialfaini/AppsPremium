import { Injectable, NotFoundException, BadRequestException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateLicenseKeyDto } from './dto/create-license-key.dto';
import { BulkCreateLicenseKeyDto } from './dto/bulk-create-license-key.dto';
import { LicenseStatus } from '@prisma/client';

@Injectable()
export class LicenseKeysService {
  constructor(private prisma: PrismaService) {}

  private generateMaskedKey(keyValue: string): string {
    if (keyValue.length <= 4) {
      return keyValue.padEnd(8, '*');
    }
    // Show last 4 chars, mask the rest: XXXX-XXXX-ABCD
    const visible = keyValue.slice(-4);
    const masked = keyValue.slice(0, -4).replace(/[A-Za-z0-9]/g, '*');
    return masked + visible;
  }

  async create(dto: CreateLicenseKeyDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check uniqueness
    const existing = await this.prisma.licenseKey.findUnique({
      where: { keyValue: dto.keyValue },
    });
    if (existing) {
      throw new BadRequestException('This license key already exists');
    }

    const maskedKey = this.generateMaskedKey(dto.keyValue);

    const licenseKey = await this.prisma.licenseKey.create({
      data: {
        productId: dto.productId,
        keyValue: dto.keyValue,
        maskedKey,
        notes: dto.notes,
        expiredAt: dto.expiredAt ? new Date(dto.expiredAt) : undefined,
      },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
    });

    // Update product stock count
    await this.prisma.product.update({
      where: { id: dto.productId },
      data: { stock: { increment: 1 } },
    });

    return licenseKey;
  }

  async bulkCreate(dto: BulkCreateLicenseKeyDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: dto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const data = dto.keys.map((key) => ({
      productId: dto.productId,
      keyValue: key,
      maskedKey: this.generateMaskedKey(key),
    }));

    const result = await this.prisma.$transaction(async (tx) => {
      const created = await tx.licenseKey.createMany({
        data,
        skipDuplicates: true,
      });

      // Update product stock count
      await tx.product.update({
        where: { id: dto.productId },
        data: { stock: { increment: created.count } },
      });

      return created;
    });

    return { count: result.count, productId: dto.productId };
  }

  async findByProduct(productId: string) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.licenseKey.findMany({
      where: {
        productId,
        deletedAt: null,
      },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findMyLicenses(userId: string) {
    return this.prisma.licenseKey.findMany({
      where: {
        status: LicenseStatus.SOLD,
        deletedAt: null,
        orderItem: {
          order: {
            userId,
          },
        },
      },
      include: {
        product: {
          select: {
            id: true,
            name: true,
            slug: true,
            platform: true,
            licenseType: true,
            activationGuide: true,
            images: {
              where: { isPrimary: true },
              take: 1,
              select: { url: true },
            },
          },
        },
        orderItem: {
          select: {
            id: true,
            orderId: true,
            order: {
              select: { id: true, orderNumber: true, status: true, createdAt: true },
            },
          },
        },
      },
      orderBy: { soldAt: 'desc' },
    });
  }

  // Reveal full key - only for the owner
  async revealKey(licenseKeyId: string, userId: string) {
    const licenseKey = await this.prisma.licenseKey.findUnique({
      where: { id: licenseKeyId },
      include: {
        orderItem: {
          include: {
            order: {
              select: { userId: true },
            },
          },
        },
        product: {
          select: { id: true, name: true, slug: true, activationGuide: true },
        },
      },
    });

    if (!licenseKey) {
      throw new NotFoundException('License key not found');
    }

    // Verify ownership
    if (!licenseKey.orderItem || licenseKey.orderItem.order.userId !== userId) {
      throw new ForbiddenException('You do not have access to this license key');
    }

    // Audit log the reveal
    await this.prisma.auditLog.create({
      data: {
        userId,
        action: 'LICENSE_KEY_REVEALED',
        entity: 'LicenseKey',
        entityId: licenseKeyId,
        details: `User revealed full license key for product ${licenseKey.product.name}`,
      },
    });

    return {
      id: licenseKey.id,
      keyValue: licenseKey.keyValue,
      maskedKey: licenseKey.maskedKey,
      status: licenseKey.status,
      expiredAt: licenseKey.expiredAt,
      soldAt: licenseKey.soldAt,
      product: licenseKey.product,
    };
  }

  async updateStatus(id: string, status: LicenseStatus) {
    const licenseKey = await this.prisma.licenseKey.findUnique({
      where: { id },
    });

    if (!licenseKey) {
      throw new NotFoundException('License key not found');
    }

    return this.prisma.licenseKey.update({
      where: { id },
      data: { status },
      include: {
        product: {
          select: { id: true, name: true, slug: true },
        },
      },
    });
  }

  async assignToOrderItem(keyId: string, orderItemId: string) {
    return this.prisma.licenseKey.update({
      where: { id: keyId },
      data: {
        orderItemId,
        status: LicenseStatus.SOLD,
        soldAt: new Date(),
      },
    });
  }

  async findAvailableForProduct(productId: string) {
    return this.prisma.licenseKey.findFirst({
      where: {
        productId,
        status: LicenseStatus.AVAILABLE,
        deletedAt: null,
      },
      orderBy: { createdAt: 'asc' },
    });
  }
}
