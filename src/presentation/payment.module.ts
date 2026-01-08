import { Module } from '@nestjs/common';
import { PaymentController } from './controllers/payment.controller';
import { CreatePaymentUseCase } from '../application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from '../application/use-cases/update-payment.use-case';
import { GetPaymentUseCase } from '../application/use-cases/get-payment.use-case';
import { ListPaymentsUseCase } from '../application/use-cases/list-payments.use-case';
import { RepositoriesModule } from '../infrastructure/repositories/repositories.module';
import { MercadoPagoService } from '../infrastructure/external-services/mercado-pago.service';
import { TemporalModule } from '../infrastructure/temporal/temporal.module';
import { ConfigModule } from '@nestjs/config';

@Module({
  imports: [RepositoriesModule, TemporalModule, ConfigModule],
  controllers: [PaymentController],
  providers: [
    CreatePaymentUseCase,
    UpdatePaymentUseCase,
    GetPaymentUseCase,
    ListPaymentsUseCase,
    MercadoPagoService,
  ],
})
export class PaymentModule {}
