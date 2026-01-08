import { Test, TestingModule } from '@nestjs/testing';
import { PaymentController } from './payment.controller';
import { CreatePaymentUseCase } from '../../application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from '../../application/use-cases/update-payment.use-case';
import { GetPaymentUseCase } from '../../application/use-cases/get-payment.use-case';
import { ListPaymentsUseCase } from '../../application/use-cases/list-payments.use-case';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';

describe('PaymentController', () => {
  let controller: PaymentController;
  let createPaymentUseCase: jest.Mocked<CreatePaymentUseCase>;
  let getPaymentUseCase: jest.Mocked<GetPaymentUseCase>;
  let listPaymentsUseCase: jest.Mocked<ListPaymentsUseCase>;
  let updatePaymentUseCase: jest.Mocked<UpdatePaymentUseCase>;

  beforeEach(async () => {
    const mockCreatePaymentUseCase = {
      execute: jest.fn(),
    };

    const mockGetPaymentUseCase = {
      execute: jest.fn(),
    };

    const mockListPaymentsUseCase = {
      execute: jest.fn(),
    };

    const mockUpdatePaymentUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [PaymentController],
      providers: [
        {
          provide: CreatePaymentUseCase,
          useValue: mockCreatePaymentUseCase,
        },
        {
          provide: GetPaymentUseCase,
          useValue: mockGetPaymentUseCase,
        },
        {
          provide: ListPaymentsUseCase,
          useValue: mockListPaymentsUseCase,
        },
        {
          provide: UpdatePaymentUseCase,
          useValue: mockUpdatePaymentUseCase,
        },
      ],
    }).compile();

    controller = module.get<PaymentController>(PaymentController);
    createPaymentUseCase = module.get(CreatePaymentUseCase);
    getPaymentUseCase = module.get(GetPaymentUseCase);
    listPaymentsUseCase = module.get(ListPaymentsUseCase);
    updatePaymentUseCase = module.get(UpdatePaymentUseCase);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('createPayment', () => {
    it('should create a payment', async () => {
      const createDto = {
        cpf: '12345678901',
        description: 'Test payment',
        amount: 100.0,
        paymentMethod: PaymentMethod.PIX,
      };

      const mockPayment = {
        id: '123',
        ...createDto,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      createPaymentUseCase.execute.mockResolvedValue(mockPayment as any);

      const result = await controller.createPayment(createDto);

      expect(createPaymentUseCase.execute).toHaveBeenCalledWith(createDto);
      expect(result).toMatchObject({
        id: mockPayment.id,
        cpf: mockPayment.cpf,
        description: mockPayment.description,
        amount: mockPayment.amount,
        paymentMethod: mockPayment.paymentMethod,
        status: mockPayment.status,
      });
    });
  });

  describe('getPayment', () => {
    it('should get a payment by id', async () => {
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

      getPaymentUseCase.execute.mockResolvedValue(mockPayment as any);

      const result = await controller.getPayment('123');

      expect(getPaymentUseCase.execute).toHaveBeenCalledWith('123');
      expect(result.id).toBe(mockPayment.id);
    });
  });

  describe('listPayments', () => {
    it('should list payments', async () => {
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
      ];

      listPaymentsUseCase.execute.mockResolvedValue(mockPayments as any);

      const result = await controller.listPayments();

      expect(listPaymentsUseCase.execute).toHaveBeenCalled();
      expect(result).toHaveLength(1);
    });
  });

  describe('updatePayment', () => {
    it('should update a payment', async () => {
      const mockPayment = {
        id: '123',
        cpf: '12345678901',
        description: 'Test payment',
        amount: 100,
        paymentMethod: PaymentMethod.PIX,
        status: PaymentStatus.PAID,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      updatePaymentUseCase.execute.mockResolvedValue(mockPayment as any);

      const result = await controller.updatePayment('123', {
        status: PaymentStatus.PAID,
      });

      expect(updatePaymentUseCase.execute).toHaveBeenCalledWith('123', {
        status: PaymentStatus.PAID,
      });
      expect(result.status).toBe(PaymentStatus.PAID);
    });
  });
});
