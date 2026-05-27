import {
  Controller,
  Get,
  Post,
  Patch,
  Param,
  Body,
} from '@nestjs/common';
import { ApiTags, ApiOperation, ApiResponse, ApiBearerAuth } from '@nestjs/swagger';
import { PaymentsService } from './payments.service';
import { ApprovePaymentDto } from './dto/approve-payment.dto';
import { Roles } from '../common/decorators/roles.decorator';
import { CurrentUser } from '../common/decorators/current-user.decorator';


@ApiTags('Payments')
@ApiBearerAuth()
@Controller()
export class PaymentsController {
  constructor(private readonly paymentsService: PaymentsService) {}

  @Get('payments/my-payments')
  @ApiOperation({ summary: 'Get current user payments' })
  @ApiResponse({ status: 200, description: 'Payments retrieved successfully' })
  async findMyPayments(@CurrentUser() user: { id: string }) {
    return this.paymentsService.findMyPayments(user.id);
  }

  @Post('payments/:orderId/simulate')
  @ApiOperation({ summary: 'Simulate payment success (for testing)' })
  @ApiResponse({ status: 200, description: 'Payment simulated successfully' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 400, description: 'Payment cannot be simulated' })
  async simulate(@Param('orderId') orderId: string) {
    return this.paymentsService.simulate(orderId);
  }

  @Patch('admin/payments/:id/approve')
  @Roles('ADMIN', 'SUPER_ADMIN', 'FINANCE')
  @ApiOperation({ summary: 'Approve a payment (Admin/Finance) — triggers auto license delivery' })
  @ApiResponse({ status: 200, description: 'Payment approved, license keys sent' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 400, description: 'Payment cannot be approved' })
  async approve(
    @Param('id') id: string,
    @Body() dto: ApprovePaymentDto,
    @CurrentUser() user: { id: string },
  ) {
    return this.paymentsService.approve(id, dto, user.id);
  }

  @Patch('admin/payments/:id/reject')
  @Roles('ADMIN', 'SUPER_ADMIN')
  @ApiOperation({ summary: 'Reject a payment (Admin)' })
  @ApiResponse({ status: 200, description: 'Payment rejected' })
  @ApiResponse({ status: 404, description: 'Payment not found' })
  @ApiResponse({ status: 400, description: 'Payment cannot be rejected' })
  async reject(@Param('id') id: string) {
    return this.paymentsService.reject(id);
  }
}
