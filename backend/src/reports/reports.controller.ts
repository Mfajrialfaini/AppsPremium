import { Controller, Get, Query, Res, Header } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { ReportsService } from './reports.service';
import { ReportFilterDto } from './dto/report-filter.dto';
import { Roles } from '../common/decorators/roles.decorator';
import type { Response } from 'express';

@ApiTags('Reports')
@ApiBearerAuth()
@Roles('ADMIN', 'SUPER_ADMIN', 'FINANCE')
@Controller('admin/reports')
export class ReportsController {
  constructor(private readonly reportsService: ReportsService) {}

  // ===== DASHBOARD STATS =====
  @Get('dashboard')
  @ApiOperation({ summary: 'Get dashboard statistics' })
  @ApiResponse({ status: 200, description: 'Dashboard stats retrieved' })
  async getDashboardStats() {
    return this.reportsService.getDashboardStats();
  }

  // ===== CHARTS =====
  @Get('charts/daily-revenue')
  @ApiOperation({ summary: 'Daily revenue chart data (30 days)' })
  async getDailyRevenue() {
    return this.reportsService.getDailyRevenue();
  }

  @Get('charts/monthly-revenue')
  @ApiOperation({ summary: 'Monthly revenue chart data (12 months)' })
  async getMonthlyRevenue() {
    return this.reportsService.getMonthlyRevenue();
  }

  @Get('charts/orders-by-status')
  @ApiOperation({ summary: 'Order distribution by status' })
  async getOrdersByStatus() {
    return this.reportsService.getOrdersByStatus();
  }

  @Get('charts/revenue-by-category')
  @ApiOperation({ summary: 'Revenue breakdown by product category' })
  async getRevenueByCategory() {
    return this.reportsService.getRevenueByCategory();
  }

  @Get('charts/payment-methods')
  @ApiOperation({ summary: 'Payment method usage statistics' })
  async getPaymentMethodUsage() {
    return this.reportsService.getPaymentMethodUsage();
  }

  // ===== TABLES =====
  @Get('tables/best-sellers')
  @ApiOperation({ summary: 'Best selling products' })
  async getBestSellers() {
    return this.reportsService.getBestSellers();
  }

  @Get('tables/recent-orders')
  @ApiOperation({ summary: 'Most recent orders' })
  async getRecentOrders() {
    return this.reportsService.getRecentOrders();
  }

  @Get('tables/pending-payments')
  @ApiOperation({ summary: 'Pending payments waiting for approval' })
  async getPendingPayments() {
    return this.reportsService.getPendingPayments();
  }

  @Get('tables/low-stock')
  @ApiOperation({ summary: 'Products with low license key stock' })
  async getLowStockProducts() {
    return this.reportsService.getLowStockProducts();
  }

  @Get('tables/audit-logs')
  @ApiOperation({ summary: 'Recent audit log entries' })
  async getRecentAuditLogs() {
    return this.reportsService.getRecentAuditLogs();
  }

  // ===== EXPORT =====
  @Get('export/orders')
  @ApiOperation({ summary: 'Export orders report (JSON or CSV)' })
  async exportOrders(@Query() filter: ReportFilterDto, @Res() res: any) {
    const data = await this.reportsService.getOrdersReport(filter);

    if (filter.format === 'csv') {
      const headers = ['Order Number', 'Customer', 'Email', 'Status', 'Subtotal', 'Discount', 'Total', 'Payment Method', 'Payment Status', 'Products', 'Category', 'Date'];
      const csv = [
        headers.join(','),
        ...data.map((row) =>
          [
            row.orderNumber,
            `"${row.customer}"`,
            row.email,
            row.status,
            row.subtotal,
            row.discount,
            row.total,
            row.paymentMethod,
            row.paymentStatus,
            `"${row.products}"`,
            `"${row.category}"`,
            row.date,
          ].join(',')
        ),
      ].join('\n');

      res.setHeader('Content-Type', 'text/csv');
      res.setHeader('Content-Disposition', `attachment; filename=orders-report-${new Date().toISOString().split('T')[0]}.csv`);
      return res.send(csv);
    }

    // Default: JSON
    return res.json({ success: true, message: 'Report generated', data });
  }
}
