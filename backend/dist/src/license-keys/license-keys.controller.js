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
exports.LicenseKeysController = void 0;
const common_1 = require("@nestjs/common");
const swagger_1 = require("@nestjs/swagger");
const license_keys_service_1 = require("./license-keys.service");
const create_license_key_dto_1 = require("./dto/create-license-key.dto");
const bulk_create_license_key_dto_1 = require("./dto/bulk-create-license-key.dto");
const roles_decorator_1 = require("../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../common/decorators/current-user.decorator");
const client_1 = require("@prisma/client");
let LicenseKeysController = class LicenseKeysController {
    licenseKeysService;
    constructor(licenseKeysService) {
        this.licenseKeysService = licenseKeysService;
    }
    async create(dto) {
        return this.licenseKeysService.create(dto);
    }
    async bulkCreate(dto) {
        return this.licenseKeysService.bulkCreate(dto);
    }
    async findByProduct(productId) {
        return this.licenseKeysService.findByProduct(productId);
    }
    async findMyLicenses(user) {
        return this.licenseKeysService.findMyLicenses(user.id);
    }
    async updateStatus(id, status) {
        return this.licenseKeysService.updateStatus(id, status);
    }
    async revealKey(id, user) {
        return this.licenseKeysService.revealKey(id, user.id);
    }
};
exports.LicenseKeysController = LicenseKeysController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Create a single license key (Admin)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'License key created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Product not found' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_license_key_dto_1.CreateLicenseKeyDto]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "create", null);
__decorate([
    (0, common_1.Post)('bulk'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Bulk create license keys (Admin)' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'License keys created successfully' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Product not found' }),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [bulk_create_license_key_dto_1.BulkCreateLicenseKeyDto]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "bulkCreate", null);
__decorate([
    (0, common_1.Get)('product/:productId'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all license keys for a product (Admin)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'License keys retrieved' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'Product not found' }),
    __param(0, (0, common_1.Param)('productId')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "findByProduct", null);
__decorate([
    (0, common_1.Get)('my-licenses'),
    (0, swagger_1.ApiOperation)({ summary: 'Get all purchased license keys for current user' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'User license keys retrieved' }),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "findMyLicenses", null);
__decorate([
    (0, common_1.Patch)(':id/status'),
    (0, roles_decorator_1.Roles)('ADMIN', 'SUPER_ADMIN'),
    (0, swagger_1.ApiOperation)({ summary: 'Update license key status (Admin)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'License key status updated' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'License key not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Query)('status')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "updateStatus", null);
__decorate([
    (0, common_1.Get)(':id/reveal'),
    (0, swagger_1.ApiOperation)({ summary: 'Reveal full license key (owner only)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Full license key revealed' }),
    (0, swagger_1.ApiResponse)({ status: 403, description: 'Not the owner of this key' }),
    (0, swagger_1.ApiResponse)({ status: 404, description: 'License key not found' }),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", Promise)
], LicenseKeysController.prototype, "revealKey", null);
exports.LicenseKeysController = LicenseKeysController = __decorate([
    (0, swagger_1.ApiTags)('License Keys'),
    (0, swagger_1.ApiBearerAuth)(),
    (0, common_1.Controller)('license-keys'),
    __metadata("design:paramtypes", [license_keys_service_1.LicenseKeysService])
], LicenseKeysController);
//# sourceMappingURL=license-keys.controller.js.map