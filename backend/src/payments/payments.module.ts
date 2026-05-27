import { Module, forwardRef } from '@nestjs/common';
import { PaymentsService } from './payments.service';
import { PaymentsController } from './payments.controller';
import { OrdersModule } from '../orders/orders.module';
import { LicenseKeysModule } from '../license-keys/license-keys.module';

@Module({
  imports: [
    forwardRef(() => OrdersModule),
    LicenseKeysModule,
  ],
  controllers: [PaymentsController],
  providers: [PaymentsService],
  exports: [PaymentsService],
})
export class PaymentsModule {}
