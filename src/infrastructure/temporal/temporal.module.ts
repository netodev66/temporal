import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { TemporalClientService } from './temporal-client.service';
import { PaymentActivities } from './activities';

@Module({
  imports: [ConfigModule],
  providers: [TemporalClientService, PaymentActivities],
  exports: [TemporalClientService, PaymentActivities],
})
export class TemporalModule {}
