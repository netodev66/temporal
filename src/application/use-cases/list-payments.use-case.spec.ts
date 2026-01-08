import { Test, TestingModule } from '@nestjs/testing';
import { ListPaymentsUseCase } from './list-payments.use-case';
import { IPaymentRepository } from '../../domain/repositories/payment.repository.interface';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';

describe('ListPaymentsUseCase', () => {
  let useCase: ListPaymentsUseCase;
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
        ListPaymentsUseCase,
        {
          provide: 'IPaymentRepository',
          useValue: mockPaymentRepository,
        },
      ],
    }).compile();

    useCase = module.get<ListPaymentsUseCase>(ListPaymentsUseCase);
    paymentRepository = module.get('IPaymentRepository');
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  it('should return all payments without filters', async () => {
    const mockPayments = [
      {
        id: '1',
        cpf: '12345678901',
        description: 'Payment 1',
        amount: 100,
        paymentMethod: PaymentMethod.PIX,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
      {
        id: '2',
        cpf: '98765432109',
        description: 'Payment 2',
        amount: 200,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        status: PaymentStatus.PAID,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    paymentRepository.findAll.mockResolvedValue(mockPayments as any);

    const result = await useCase.execute();

    expect(paymentRepository.findAll).toHaveBeenCalledWith(undefined);
    expect(result).toEqual(mockPayments);
    expect(result).toHaveLength(2);
  });

  it('should filter payments by CPF', async () => {
    const cpf = '12345678901';
    const mockPayments = [
      {
        id: '1',
        cpf: cpf,
        description: 'Payment 1',
        amount: 100,
        paymentMethod: PaymentMethod.PIX,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    paymentRepository.findAll.mockResolvedValue(mockPayments as any);

    const result = await useCase.execute({ cpf });

    expect(paymentRepository.findAll).toHaveBeenCalledWith({ cpf });
    expect(result).toEqual(mockPayments);
    expect(result).toHaveLength(1);
  });

  it('should filter payments by payment method', async () => {
    const paymentMethod = PaymentMethod.CREDIT_CARD;
    const mockPayments = [
      {
        id: '2',
        cpf: '98765432109',
        description: 'Payment 2',
        amount: 200,
        paymentMethod: PaymentMethod.CREDIT_CARD,
        status: PaymentStatus.PAID,
        createdAt: new Date(),
        updatedAt: new Date(),
      },
    ];

    paymentRepository.findAll.mockResolvedValue(mockPayments as any);

    const result = await useCase.execute({ paymentMethod });

    expect(paymentRepository.findAll).toHaveBeenCalledWith({ paymentMethod });
    expect(result).toEqual(mockPayments);
  });
});
