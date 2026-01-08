import { Injectable, Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { CreatePaymentInput } from './interfaces/create-payment-input.interface';
import { CreatePreferenceInput } from './interfaces/create-preference-input.interface';
import { UpdateStatusInput } from './interfaces/update-status-input.interface';

@Injectable()
export class PaymentActivities {
  private readonly logger = new Logger(PaymentActivities.name);

  constructor(private readonly dataSource: DataSource) {}

  async createPaymentInDatabase(input: CreatePaymentInput): Promise<void> {
    this.logger.log(`Creating payment in database: ${input.paymentId}`);
  }

  async createMercadoPagoPreference(
    input: CreatePreferenceInput,
  ): Promise<string> {
    this.logger.log(
      `Creating Mercado Pago preference for payment: ${input.paymentId}`,
    );
    return 'preference-id';
  }

  async updatePaymentStatus(input: UpdateStatusInput): Promise<void> {
    this.logger.log(
      `Updating payment status: ${input.paymentId} to ${input.status}`,
    );
  }

  async getMercadoPagoPaymentStatus(preferenceId: string): Promise<string> {
    this.logger.log(`Getting Mercado Pago payment status: ${preferenceId}`);
    return 'pending';
  }
}

export async function createPaymentInDatabase(
  input: CreatePaymentInput,
): Promise<void> {
  console.log('Creating payment in database:', input.paymentId);
}

export async function createMercadoPagoPreference(
  input: CreatePreferenceInput,
): Promise<string> {
  console.log('Creating Mercado Pago preference:', input);
  return 'mock-preference-id';
}

export async function updatePaymentStatus(
  input: UpdateStatusInput,
): Promise<void> {
  console.log('Updating payment status:', input);
}

export async function getMercadoPagoPaymentStatus(
  preferenceId: string,
): Promise<string> {
  console.log('Getting payment status:', preferenceId);
  return 'pending';
}
