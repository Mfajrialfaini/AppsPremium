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
exports.PaymentsController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const payments_service_1 = require("./payments.service");
const approve_payment_dto_1 = require("./dto/approve-payment.dto");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
let PaymentsController = class PaymentsController {
    paymentsService;
    constructor(paymentsService) {
        this.paymentsService = paymentsService;
    }
    async findMyPayments(user) {
        return this.paymentsService.findMyPayments(user.id);
    }
    async simulate(orderId) {
        return this.paymentsService.simulate(orderId);
    }
    async approve(id, dto, user) {
        return this.paymentsService.approve(id, dto, user.id);
    }
    async reject(id) {
        return this.paymentsService.reject(id);
    }
};
exports.PaymentsController = PaymentsController;
__decorate([
    (0, common_1.Get)('payments/my-payments'),
    (0, swagger_1.ApiOperation)({ summary: 'Get current user payments' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payments retrieved successfully' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "findMyPayments", null);
__decorate([
    (0, common_1.Post)('payments/:orderId/simulate'),
    (0, swagger_1.ApiOperation)({ summary: 'Simulate payment success (for testing)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment simulated successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Payment not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Payment cannot be simulated' }),
    __param(0, (0, common_1.Param)('orderId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "simulate", null);
__decorate([
    (0, common_1.Patch)('admin/payments/:id/approve'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN', 'FINANCE'),
    (0, swagger_1.ApiOperation)({ summary: 'Approve a payment (Admin/Finance) — triggers auto license delivery' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment approved, license keys sent' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Payment not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Payment cannot be approved' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, approve_payment_dto_1.ApprovePaymentDto, Object]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "approve", null);
__decorate([
    (0, common_1.Patch)('admin/payments/:id/reject'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Reject a payment (Admin)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Payment rejected' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Payment not found' }),
    (0, swagger_1.ApiResponse)({ status: 400, description: 'Payment cannot be rejected' }),
    __param(0, (0, common_1.Param)('id')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], PaymentsController.prototype, "reject", null);
exports.PaymentsController = PaymentsController = __decorate([
    (0, swagger_1.ApiTags)('Payments'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)(),
    __metadata("design:paramtypes", [payments_service_1.PaymentsService])
], PaymentsController);
//# sourceMappingURL=payments.controller.js.map