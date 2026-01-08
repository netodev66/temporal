import { Test, TestingModule } from '@nestjs/testing';
import { GetPaymentUseCase } from './get-payment.use-case';
import { IPaymentRepository } from '../../domain/repositories/payment.repository.interface';
import { NotFoundException } from '@nestjs/common';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';

describe('GetPaymentUseCase', () => {
  let useCase: GetPaymentUseCase;
  let paymentRepository: jest.Mocked<IPaymentRepository>;

  beforeEach(async () => {
    const mockPaymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetPaymentUseCase,
        {
          provide: 'IPaymentRepository',
          useValue: mockPaymentRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetPaymentUseCase>(GetPaymentUseCase);
    paymentRepository = module.get('IPaymentRepository');
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should return a payment by id', async () => {
    const mockPayment = {
      id: '123',
      cpf: '12345678901',
      description: 'Test payment',
      amount: 100.0,
      paymentMethod: PaymentMethod.PIX,
      status: PaymentStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    };

    paymentRepository.findById.mockResolvedValue(mockPayment as any);

    const result = await useCase.execute('123');

    expect(paymentRepository.findById).toHaveBeenCalledWith('123');
    expect(result).toEqual(mockPayment);
  });

  it('should throw NotFoundException if payment not found', async () => {
    paymentRepository.findById.mockResolvedValue(null);

    await expect(useCase.execute('999')).rejects.toThrow(NotFoundException);
    await expect(useCase.execute('999')).rejects.toThrow(
      'Payment with ID 999 not found',
    );
  });
});
