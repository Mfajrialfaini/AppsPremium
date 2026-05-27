import { Module, forwardRef } from '@nestjs/common';
import { OrdersService } from './orders.service';
import { OrdersController } from './orders.controller';
import { LicenseKeysModule } from '../license-keys/license-keys.module';
import { PaymentsModule } from '../payments/payments.module';

@Module({
  imports: [
    LicenseKeysModule,
    forwardRef(() => PaymentsModule),
  ],
  controllers: [OrdersController],
  providers: [OrdersService],
  exports: [OrdersService],
})
export class OrdersModule {}
