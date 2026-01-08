import { Payment } from '../entities/payment.entity';
import { PaymentMethod } from '../enums/payment.enum';

export interface PaymentFilters {
  cpf?: string;
  paymentMethod?: PaymentMethod;
}

export interface IPaymentRepository {
  create(payment: Partial<Payment>): Promise<Payment>;
  update(id: string, payment: Partial<Payment>): Promise<Payment>;
  findById(id: string): Promise<Payment | null>;
  findAll(filters?: PaymentFilters): Promise<Payment[]>;
}
