import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Payment } from '../../domain/entities/payment.entity';
import {
  IPaymentRepository,
  PaymentFilters,
} from '../../domain/repositories/payment.repository.interface';

@Injectable()
export class PaymentRepository implements IPaymentRepository {
  constructor(
    @InjectRepository(Payment)
    private readonly repository: Repository<Payment>,
  ) {}

  async create(payment: Partial<Payment>): Promise<Payment> {
    const newPayment = this.repository.create(payment);
    return await this.repository.save(newPayment);
  }

  async update(id: string, payment: Partial<Payment>): Promise<Payment> {
    await this.repository.update(id, payment);
    const updatedPayment = await this.findById(id);
    if (!updatedPayment) {
      throw new Error('Payment not found after update');
    }
    return updatedPayment;
  }

  async findById(id: string): Promise<Payment | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findAll(filters?: PaymentFilters): Promise<Payment[]> {
    const query = this.repository.createQueryBuilder('payment');

    if (filters?.cpf) {
      query.andWhere('payment.cpf = :cpf', { cpf: filters.cpf });
    }

    if (filters?.paymentMethod) {
      query.andWhere('payment.paymentMethod = :paymentMethod', {
        paymentMethod: filters.paymentMethod,
      });
    }

    return await query.getMany();
  }
}
