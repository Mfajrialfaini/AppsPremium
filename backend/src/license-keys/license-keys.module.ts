import { Module } from '@nestjs/common';
import { LicenseKeysService } from './license-keys.service';
import { LicenseKeysController } from './license-keys.controller';

@Module({
  controllers: [LicenseKeysController],
  providers: [LicenseKeysService],
  exports: [LicenseKeysService],
})
export class LicenseKeysModule {}
