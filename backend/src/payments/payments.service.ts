import {
  Injectable,
  NotFoundException,
  BadRequestException,
  Inject,
  forwardRef,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
import { OrdersService } from '../orders/orders.service';
import { PaymentStatus, OrderStatus } from '@prisma/client';

@Injectable()
export class PaymentsService {
  constructor(
    private prisma: PrismaService,
    @Inject(forwardRef(() => OrdersService))
    private ordersService: OrdersService,
  ) {}

  async findByOrder(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            grandTotal: true,
            customerName: true,
            customerEmail: true,
          },
        },
      },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    return payment;
  }

  async findMyPayments(userId: string) {
    return this.prisma.payment.findMany({
      where: {
        order: {
          userId,
          deletedAt: null,
        },
      },
      include: {
        order: {
          select: {
            id: true,
            orderNumber: true,
            status: true,
            grandTotal: true,
            customerName: true,
            customerEmail: true,
            items: {
              include: {
                product: {
                  select: { id: true, name: true, slug: true },
                },
              },
            },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async approve(paymentId: string, dto: ApprovePaymentDto, adminUserId?: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: { include: { items: true } } },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === PaymentStatus.PAID) {
      throw new BadRequestException('Payment has already been approved');
    }

    if (payment.status === PaymentStatus.FAILED) {
      throw new BadRequestException('Cannot approve a failed payment');
    }

    const orderId = payment.orderId;
    const order = payment.order;

    // ===== STEP 1: Update payment status to PAID =====
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: {
        status: PaymentStatus.PAID,
        paidAt: new Date(),
        transactionId: dto.transactionId,
      },
    });

    // ===== STEP 2: Update order status to PAID =====
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.PAID },
    });

    // ===== STEP 3-6: Find & assign license keys, reduce stock =====
    let allKeysAssigned = true;

    for (const item of order.items) {
      const availableKey = await this.prisma.licenseKey.findFirst({
        where: {
          productId: item.productId,
          status: 'AVAILABLE',
          deletedAt: null,
        },
        orderBy: { createdAt: 'asc' },
      });

      if (availableKey) {
        // Assign license key to order item
        await this.prisma.licenseKey.update({
          where: { id: availableKey.id },
          data: {
            orderItemId: item.id,
            status: 'SOLD',
            soldAt: new Date(),
          },
        });
      } else {
        allKeysAssigned = false;
      }
    }

    if (!allKeysAssigned) {
      // ===== Insufficient stock: set PROCESSING + alert admin =====
      await this.prisma.order.update({
        where: { id: orderId },
        data: { status: OrderStatus.PROCESSING },
      });

      // Create admin notification
      // Find all admin users
      const adminRoles = await this.prisma.userRole.findMany({
        where: {
          role: { name: { in: ['ADMIN', 'SUPER_ADMIN'] } },
        },
        select: { userId: true },
      });

      for (const ar of adminRoles) {
        await this.prisma.notification.create({
          data: {
            userId: ar.userId,
            title: 'License Key Stock Alert',
            message: `Order ${order.orderNumber} has been paid but there are not enough license keys in stock. Please add more keys and resend.`,
          },
        });
      }

      // Audit log
      await this.prisma.auditLog.create({
        data: {
          userId: adminUserId,
          action: 'PAYMENT_APPROVED_INSUFFICIENT_STOCK',
          entity: 'Payment',
          entityId: paymentId,
          details: `Payment approved for order ${order.orderNumber} but insufficient license key stock. Order set to PROCESSING.`,
        },
      });

      return this.getPaymentWithOrder(paymentId);
    }

    // ===== STEP 7: Update order status to LICENSE_SENT =====
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.LICENSE_SENT },
    });

    // ===== STEP 8: Create invoice =====
    const invoiceNumber = `INV-${Date.now()}-${Math.floor(1000 + Math.random() * 9000)}`;
    await this.prisma.invoice.create({
      data: {
        orderId,
        invoiceNumber,
      },
    });

    // ===== STEP 9: Create notification for customer =====
    await this.prisma.notification.create({
      data: {
        userId: order.userId,
        title: 'License Key Telah Dikirim! 🎉',
        message: `Pembayaran untuk pesanan ${order.orderNumber} telah dikonfirmasi. License key kamu sudah tersedia di halaman My Licenses. Terima kasih telah berbelanja di AppVault!`,
      },
    });

    // ===== STEP 10: Audit log =====
    await this.prisma.auditLog.create({
      data: {
        userId: adminUserId,
        action: 'PAYMENT_APPROVED_LICENSE_SENT',
        entity: 'Payment',
        entityId: paymentId,
        details: `Payment approved and license keys sent for order ${order.orderNumber}. Invoice ${invoiceNumber} created.`,
      },
    });

    // Set order to COMPLETED
    await this.prisma.order.update({
      where: { id: orderId },
      data: { status: OrderStatus.COMPLETED },
    });

    return this.getPaymentWithOrder(paymentId);
  }

  async reject(paymentId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: { order: true },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found');
    }

    if (payment.status === PaymentStatus.PAID) {
      throw new BadRequestException('Cannot reject an already paid payment');
    }

    // Update payment status to FAILED
    await this.prisma.payment.update({
      where: { id: paymentId },
      data: { status: PaymentStatus.FAILED },
    });

    // Update order status to CANCELLED
    await this.prisma.order.update({
      where: { id: payment.orderId },
      data: { status: OrderStatus.CANCELLED },
    });

    // Restore product stock
    const orderItems = await this.prisma.orderItem.findMany({
      where: { orderId: payment.orderId },
    });

    for (const item of orderItems) {
      await this.prisma.product.update({
        where: { id: item.productId },
        data: {
          stock: { increment: item.quantity },
          soldCount: { decrement: item.quantity },
        },
      });
    }

    // Notify customer
    await this.prisma.notification.create({
      data: {
        userId: payment.order.userId,
        title: 'Pembayaran Ditolak',
        message: `Pembayaran untuk pesanan ${payment.order.orderNumber} tidak dapat diverifikasi. Silakan hubungi support jika ada pertanyaan.`,
      },
    });

    return this.getPaymentWithOrder(paymentId);
  }

  async simulate(orderId: string) {
    const payment = await this.prisma.payment.findUnique({
      where: { orderId },
    });

    if (!payment) {
      throw new NotFoundException('Payment not found for this order');
    }

    if (payment.status !== PaymentStatus.PENDING) {
      throw new BadRequestException(
        `Cannot simulate payment. Current status: ${payment.status}`,
      );
    }

    return this.approve(payment.id, {
      transactionId: `SIM-${Date.now()}`,
    });
  }

  private async getPaymentWithOrder(paymentId: string) {
    return this.prisma.payment.findUnique({
      where: { id: paymentId },
      include: {
        order: {
          include: {
            items: {
              include: {
                product: {
                  select: { id: true, name: true, slug: true, platform: true, licenseType: true, activationGuide: true },
                },
                licenseKey: {
                  select: { id: true, maskedKey: true, status: true, soldAt: true },
                },
              },
            },
            invoice: true,
          },
        },
      },
    });
  }
}
