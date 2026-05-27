import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ForbiddenException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { LicenseKeysService } from '../license-keys/license-keys.service';
import { OrderStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class OrdersService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => LicenseKeysService))
    private licenseKeysService: LicenseKeysService,
  ) {}

  private generateOrderNumber(): string {
    const timestamp = Date.now().toString();
    const random = Math.floor(1000 + Math.random() * 9000).toString();
    return `AV-${timestamp}-${random}`;
  }

  async checkout(userId: string, dto: CreateOrderDto) {
    // 1. Get cart items
    const cart = await this.prisma.cart.findUnique({
      where: { userId },
      include: {
        items: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!cart || cart.items.length === 0) {
      throw new BadRequestException('Cart is empty');
    }

    // 2. Validate stock for each product
    for (const item of cart.items) {
      if (item.product.deletedAt) {
        throw new BadRequestException(
          `Product "${item.product.name}" is no longer available`,
        );
      }
      if (item.product.stock < item.quantity) {
        throw new BadRequestException(
          `Insufficient stock for "${item.product.name}". Available: ${item.product.stock}, Requested: ${item.quantity}`,
        );
      }
    }

    // 3. Generate unique order number
    const orderNumber = this.generateOrderNumber();

    // 4. Calculate subtotal
    let subtotal = 0;
    const orderItemsData = cart.items.map((item) => {
      const price = Number(item.product.price);
      const itemSubtotal = price * item.quantity;
      subtotal += itemSubtotal;
      return {
        productId: item.productId,
        price,
        quantity: item.quantity,
        subtotal: itemSubtotal,
      };
    });

    // 5. Apply promo code discount if valid
    let discountTotal = 0;
    let promoCodeId: string | undefined;

    if (dto.promoCode) {
      const promoCode = await this.prisma.promoCode.findUnique({
        where: { code: dto.promoCode },
      });

      if (!promoCode) {
        throw new BadRequestException('Invalid promo code');
      }

      if (!promoCode.isActive) {
        throw new BadRequestException('Promo code is no longer active');
      }

      if (promoCode.validFrom && new Date() < promoCode.validFrom) {
        throw new BadRequestException('Promo code is not yet valid');
      }

      if (promoCode.validUntil && new Date() > promoCode.validUntil) {
        throw new BadRequestException('Promo code has expired');
      }

      if (promoCode.maxUses && promoCode.usedCount >= promoCode.maxUses) {
        throw new BadRequestException('Promo code has reached its maximum usage');
      }

      if (promoCode.discountPercent) {
        discountTotal = (subtotal * promoCode.discountPercent) / 100;
      } else if (promoCode.discountAmount) {
        discountTotal = Number(promoCode.discountAmount);
      }

      // Discount cannot exceed subtotal
      if (discountTotal > subtotal) {
        discountTotal = subtotal;
      }

      promoCodeId = promoCode.id;
    }

    const grandTotal = subtotal - discountTotal;

    // 6. Create order with order items, payment, update stock and promo usage in a transaction
    const order = await this.prisma.$transaction(async (tx) => {
      // Create order
      const createdOrder = await tx.order.create({
        data: {
          orderNumber,
          userId,
          subtotal,
          discountTotal,
          grandTotal,
          customerName: dto.customerName,
          customerEmail: dto.customerEmail,
          customerWhatsapp: dto.customerWhatsapp,
          promoCodeId,
          items: {
            create: orderItemsData,
          },
        },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
        },
      });

      // Create payment record
      await tx.payment.create({
        data: {
          orderId: createdOrder.id,
          amount: grandTotal,
          method: dto.paymentMethod,
          status: PaymentStatus.PENDING,
        },
      });

      // Update product stock and soldCount
      for (const item of cart.items) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: { decrement: item.quantity },
            soldCount: { increment: item.quantity },
          },
        });
      }

      // Update promo code usage
      if (promoCodeId) {
        await tx.promoCode.update({
          where: { id: promoCodeId },
          data: { usedCount: { increment: 1 } },
        });
      }

      // Clear cart
      await tx.cartItem.deleteMany({
        where: { cartId: cart.id },
      });

      return createdOrder;
    });

    // Return order with payment
    return this.prisma.order.findUnique({
      where: { id: order.id },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
        payment: true,
      },
    });
  }

  async findMyOrders(userId: string) {
    return this.prisma.order.findMany({
      where: {
        userId,
        deletedAt: null,
      },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true },
            },
            licenseKey: {
              select: { id: true, maskedKey: true, status: true },
            },
          },
        },
        payment: {
          select: {
            id: true,
            amount: true,
            method: true,
            status: true,
            paidAt: true,
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(id: string, userId?: string) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                slug: true,
                platform: true,
                licenseType: true,
                activationGuide: true,
              },
            },
            licenseKey: true,
          },
        },
        payment: true,
        promoCode: {
          select: {
            id: true,
            code: true,
            discountAmount: true,
            discountPercent: true,
          },
        },
      },
    });

    if (!order || order.deletedAt) {
      throw new NotFoundException('Order not found');
    }

    // If userId provided, verify ownership
    if (userId && order.userId !== userId) {
      throw new ForbiddenException('You do not have access to this order');
    }

    return order;
  }

  async findAll(page = 1, limit = 20) {
    const skip = (page - 1) * limit;

    const [orders, total] = await this.prisma.$transaction([
      this.prisma.order.findMany({
        where: { deletedAt: null },
        include: {
          items: {
            include: {
              product: {
                select: { id: true, name: true, slug: true },
              },
            },
          },
          payment: {
            select: {
              id: true,
              amount: true,
              method: true,
              status: true,
              paidAt: true,
            },
          },
          user: {
            select: { id: true, name: true, email: true },
          },
        },
        orderBy: { createdAt: 'desc' },
        skip,
        take: limit,
      }),
      this.prisma.order.count({
        where: { deletedAt: null },
      }),
    ]);

    return {
      orders,
      meta: {
        total,
        page,
        limit,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async updateStatus(id: string, dto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order || order.deletedAt) {
      throw new NotFoundException('Order not found');
    }

    return this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: {
        items: {
          include: {
            product: {
              select: { id: true, name: true, slug: true },
            },
          },
        },
        payment: true,
      },
    });
  }

  async assignLicenseKeys(orderId: string) {
    const order = await this.prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    for (const item of order.items) {
      // For each quantity of the order item, find and assign a license key
      for (let i = 0; i < item.quantity; i++) {
        const availableKey = await this.licenseKeysService.findAvailableForProduct(
          item.productId,
        );

        if (availableKey) {
          // Only assign to first item (1:1 relationship per schema)
          if (i === 0) {
            await this.licenseKeysService.assignToOrderItem(
              availableKey.id,
              item.id,
            );
          } else {
            // Mark additional keys as SOLD without linking to order item
            await this.licenseKeysService.updateStatus(
              availableKey.id,
              'SOLD' as any,
            );
          }
        }
      }
    }
  }
}
