import { Injectable, Inject } from '@nestjs/common';
import { IPaymentRepository } from '../../domain/repositories/payment.repository.interface';
import { CreatePaymentDto } from '../../presentation/dtos/create-payment.dto';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';
import { Payment } from '../../domain/entities/payment.entity';
import { MercadoPagoService } from '../../infrastructure/external-services/mercado-pago.service';
import { TemporalClientService } from '../../infrastructure/temporal/temporal-client.service';

@Injectable()
export class CreatePaymentUseCase {
  constructor(
    @Inject('IPaymentRepository')
    private readonly paymentRepository: IPaymentRepository,
    private readonly mercadoPagoService: MercadoPagoService,
    private readonly temporalClient: TemporalClientService,
  ) {}

  async execute(createPaymentDto: CreatePaymentDto): Promise<Payment> {
    const payment = await this.paymentRepository.create({
      cpf: createPaymentDto.cpf,
      description: createPaymentDto.description,
      amount: createPaymentDto.amount,
      paymentMethod: createPaymentDto.paymentMethod,
      status: PaymentStatus.PENDING,
    });

    if (createPaymentDto.paymentMethod === PaymentMethod.PIX) {
      return payment;
    }

    if (createPaymentDto.paymentMethod === PaymentMethod.CREDIT_CARD) {
      try {
        await this.temporalClient.startWorkflow(
          `payment-${payment.id}`,
          'processCreditCardPaymentWorkflow',
          {
            paymentId: payment.id,
            cpf: payment.cpf,
            description: payment.description,
            amount: payment.amount,
          },
        );
      } catch {
        try {
          const preference = await this.mercadoPagoService.createPreference({
            items: [
              {
                title: createPaymentDto.description,
                quantity: 1,
                unit_price: createPaymentDto.amount,
              },
            ],
            payer: {
              email: `${createPaymentDto.cpf}@example.com`,
            },
            external_reference: payment.id,
          });

          await this.paymentRepository.update(payment.id, {
            mercadoPagoPreferenceId: preference.id,
          });

          return await this.paymentRepository.findById(payment.id);
        } catch {
          await this.paymentRepository.update(payment.id, {
            status: PaymentStatus.FAIL,
          });
          throw new Error('Failed to create Mercado Pago preference');
        }
      }
    }

    return payment;
  }
}
