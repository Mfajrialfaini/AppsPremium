import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
  Query,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { LicenseKeysService } from './license-keys.service';
import { CreateLicenseKeyDto } from './dto/create-license-key.dto';
import { BulkCreateLicenseKeyDto } from './dto/bulk-create-license-key.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';
import { LicenseStatus } from '@prisma/client';

@ApiTags('License Keys')
@ApiBearerAuth()
@Controller('license-keys')
export class LicenseKeysController {
  constructor(private readonly licenseKeysService: LicenseKeysService) {}

  @Post()
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Create a single license key (Admin)' })
  @ApiResponse({ status: 201, description: 'License key created successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async create(@Body() dto: CreateLicenseKeyDto) {
    return this.licenseKeysService.create(dto);
  }

  @Post('bulk')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Bulk create license keys (Admin)' })
  @ApiResponse({ status: 201, description: 'License keys created successfully' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async bulkCreate(@Body() dto: BulkCreateLicenseKeyDto) {
    return this.licenseKeysService.bulkCreate(dto);
  }

  @Get('product/:productId')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Get all license keys for a product (Admin)' })
  @ApiResponse({ status: 200, description: 'License keys retrieved' })
  @ApiResponse({ status: 404, description: 'Product not found' })
  async findByProduct(@Param('productId') productId: string) {
    return this.licenseKeysService.findByProduct(productId);
  }

  @Get('my-licenses')
  @ApiOperation({ summary: 'Get all purchased license keys for current user' })
  @ApiResponse({ status: 200, description: 'User license keys retrieved' })
  async findMyLicenses(@CurrentUser() user: { id: string }) {
    return this.licenseKeysService.findMyLicenses(user.id);
  }

  @Patch(':id/status')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Update license key status (Admin)' })
  @ApiResponse({ status: 200, description: 'License key status updated' })
  @ApiResponse({ status: 404, description: 'License key not found' })
  async updateStatus(
    @Param('id') id: string,
    @Query('status') status: LicenseStatus,
  ) {
    return this.licenseKeysService.updateStatus(id, status);
  }

  @Get(':id/reveal')
  @ApiOperation({ summary: 'Reveal full license key (owner only)' })
  @ApiResponse({ status: 200, description: 'Full license key revealed' })
  @ApiResponse({ status: 403, description: 'Not the owner of this key' })
  @ApiResponse({ status: 404, description: 'License key not found' })
  async revealKey(
    @Param('id') id: string,
    @CurrentUser() user: { id: string },
  ) {
    return this.licenseKeysService.revealKey(id, user.id);
  }
}
