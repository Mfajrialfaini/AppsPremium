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
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.ReportsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const reports_service_1 = require("./reports.service");
const report_filter_dto_1 = require("./dto/report-filter.dto");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
let ReportsController = class ReportsController {
    reportsService;
    constructor(reportsService) {
        this.reportsService = reportsService;
    }
    async getDashboardStats() {
        return this.reportsService.getDashboardStats();
    }
    async getDailyRevenue() {
        return this.reportsService.getDailyRevenue();
    }
    async getMonthlyRevenue() {
        return this.reportsService.getMonthlyRevenue();
    }
    async getOrdersByStatus() {
        return this.reportsService.getOrdersByStatus();
    }
    async getRevenueByCategory() {
        return this.reportsService.getRevenueByCategory();
    }
    async getPaymentMethodUsage() {
        return this.reportsService.getPaymentMethodUsage();
    }
    async getBestSellers() {
        return this.reportsService.getBestSellers();
    }
    async getRecentOrders() {
        return this.reportsService.getRecentOrders();
    }
    async getPendingPayments() {
        return this.reportsService.getPendingPayments();
    }
    async getLowStockProducts() {
        return this.reportsService.getLowStockProducts();
    }
    async getRecentAuditLogs() {
        return this.reportsService.getRecentAuditLogs();
    }
    async exportOrders(filter, res) {
        const data = await this.reportsService.getOrdersReport(filter);
        if (filter.format === 'csv') {
            const headers = ['Order Number', 'Customer', 'Email', 'Status', 'Subtotal', 'Discount', 'Total', 'Payment Method', 'Payment Status', 'Products', 'Category', 'Date'];
            const csv = [
                headers.join(','),
                ...data.map((row) => [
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
                ].join(',')),
            ].join('\n');
            res.setHeader('Content-Type', 'text/csv');
            res.setHeader('Content-Disposition', `attachment; filename=orders-report-${new Date().toISOString().split('T')[0]}.csv`);
            return res.send(csv);
        }
        return res.json({ success: true, message: 'Report generated', data });
    }
};
exports.ReportsController = ReportsController;
__decorate([
    (0, common_1.Get)('dashboard'),
    (0, swagger_1.ApiOperation)({ summary: 'Get dashboard statistics' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Dashboard stats retrieved' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getDashboardStats", null);
__decorate([
    (0, common_1.Get)('charts/daily-revenue'),
    (0, swagger_1.ApiOperation)({ summary: 'Daily revenue chart data (30 days)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getDailyRevenue", null);
__decorate([
    (0, common_1.Get)('charts/monthly-revenue'),
    (0, swagger_1.ApiOperation)({ summary: 'Monthly revenue chart data (12 months)' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getMonthlyRevenue", null);
__decorate([
    (0, common_1.Get)('charts/orders-by-status'),
    (0, swagger_1.ApiOperation)({ summary: 'Order distribution by status' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getOrdersByStatus", null);
__decorate([
    (0, common_1.Get)('charts/revenue-by-category'),
    (0, swagger_1.ApiOperation)({ summary: 'Revenue breakdown by product category' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getRevenueByCategory", null);
__decorate([
    (0, common_1.Get)('charts/payment-methods'),
    (0, swagger_1.ApiOperation)({ summary: 'Payment method usage statistics' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getPaymentMethodUsage", null);
__decorate([
    (0, common_1.Get)('tables/best-sellers'),
    (0, swagger_1.ApiOperation)({ summary: 'Best selling products' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getBestSellers", null);
__decorate([
    (0, common_1.Get)('tables/recent-orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Most recent orders' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getRecentOrders", null);
__decorate([
    (0, common_1.Get)('tables/pending-payments'),
    (0, swagger_1.ApiOperation)({ summary: 'Pending payments waiting for approval' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getPendingPayments", null);
__decorate([
    (0, common_1.Get)('tables/low-stock'),
    (0, swagger_1.ApiOperation)({ summary: 'Products with low license key stock' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getLowStockProducts", null);
__decorate([
    (0, common_1.Get)('tables/audit-logs'),
    (0, swagger_1.ApiOperation)({ summary: 'Recent audit log entries' }),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "getRecentAuditLogs", null);
__decorate([
    (0, common_1.Get)('export/orders'),
    (0, swagger_1.ApiOperation)({ summary: 'Export orders report (JSON or CSV)' }),
    __param(0, (0, common_1.Query)()),
    __param(1, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [report_filter_dto_1.ReportFilterDto, Object]),
    __metadata("design:returntype", Promise)
], ReportsController.prototype, "exportOrders", null);
exports.ReportsController = ReportsController = __decorate([
    (0, swagger_1.ApiTags)('Reports'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'FINANCE'),
    (0, common_1.Controller)('admin/reports'),
    __metadata("design:paramtypes", [reports_service_1.ReportsService])
], ReportsController);
//# sourceMappingURL=reports.controller.js.map