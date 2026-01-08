import { Test, TestingModule } from '@nestjs/testing';
import { CreatePaymentUseCase } from './create-payment.use-case';
import { IPaymentRepository } from '../../domain/repositories/payment.repository.interface';
import { MercadoPagoService } from '../../infrastructure/external-services/mercado-pago.service';
import { TemporalClientService } from '../../infrastructure/temporal/temporal-client.service';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';
import { CreatePaymentDto } from '../../presentation/dtos/create-payment.dto';

describe('CreatePaymentUseCase', () => {
  let useCase: CreatePaymentUseCase;
  let paymentRepository: jest.Mocked<IPaymentRepository>;
  let mercadoPagoService: jest.Mocked<MercadoPagoService>;
  let temporalClient: jest.Mocked<TemporalClientService>;

  beforeEach(async () => {
    const mockPaymentRepository = {
      create: jest.fn(),
      update: jest.fn(),
      findById: jest.fn(),
      findAll: jest.fn(),
    };

    const mockMercadoPagoService = {
      createPreference: jest.fn(),
      getPayment: jest.fn(),
    };

    const mockTemporalClient = {
      startWorkflow: jest.fn(),
      getClient: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreatePaymentUseCase,
        {
          provide: 'IPaymentRepository',
          useValue: mockPaymentRepository,
        },
        {
          provide: MercadoPagoService,
          useValue: mockMercadoPagoService,
        },
        {
          provide: TemporalClientService,
          useValue: mockTemporalClient,
        },
      ],
    }).compile();

    useCase = module.get<CreatePaymentUseCase>(CreatePaymentUseCase);
    paymentRepository = module.get('IPaymentRepository');
    mercadoPagoService = module.get(MercadoPagoService);
    temporalClient = module.get(TemporalClientService);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('PIX Payment', () => {
    it('should create a PIX payment with PENDING status', async () => {
      const createPaymentDto: CreatePaymentDto = {
        cpf: '12345678901',
        description: 'Test payment',
        amount: 100.0,
        paymentMethod: PaymentMethod.PIX,
      };

      const mockPayment = {
        id: '123',
        ...createPaymentDto,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      paymentRepository.create.mockResolvedValue(mockPayment as any);

      const result = await useCase.execute(createPaymentDto);

      expect(paymentRepository.create).toHaveBeenCalledWith({
        cpf: createPaymentDto.cpf,
        description: createPaymentDto.description,
        amount: createPaymentDto.amount,
        paymentMethod: createPaymentDto.paymentMethod,
        status: PaymentStatus.PENDING,
      });
      expect(result).toEqual(mockPayment);
      expect(temporalClient.startWorkflow).not.toHaveBeenCalled();
      expect(mercadoPagoService.createPreference).not.toHaveBeenCalled();
    });
  });

  describe('Credit Card Payment', () => {
    it('should create a credit card payment and start Temporal workflow', async () => {
      const createPaymentDto: CreatePaymentDto = {
        cpf: '12345678901',
        description: 'Test payment',
        amount: 100.0,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      const mockPayment = {
        id: '123',
        ...createPaymentDto,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      paymentRepository.create.mockResolvedValue(mockPayment as any);
      temporalClient.startWorkflow.mockResolvedValue('workflow-id');

      const result = await useCase.execute(createPaymentDto);

      expect(paymentRepository.create).toHaveBeenCalled();
      expect(temporalClient.startWorkflow).toHaveBeenCalledWith(
        `payment-${mockPayment.id}`,
        'processCreditCardPaymentWorkflow',
        expect.objectContaining({
          paymentId: mockPayment.id,
          cpf: mockPayment.cpf,
          description: mockPayment.description,
          amount: mockPayment.amount,
        }),
      );
      expect(result).toEqual(mockPayment);
    });

    it('should fallback to direct Mercado Pago integration if Temporal fails', async () => {
      const createPaymentDto: CreatePaymentDto = {
        cpf: '12345678901',
        description: 'Test payment',
        amount: 100.0,
        paymentMethod: PaymentMethod.CREDIT_CARD,
      };

      const mockPayment = {
        id: '123',
        ...createPaymentDto,
        status: PaymentStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const mockPreference = {
        id: 'preference-123',
        init_point: 'https://mercadopago.com',
        sandbox_init_point: 'https://sandbox.mercadopago.com',
      };

      paymentRepository.create.mockResolvedValue(mockPayment as any);
      temporalClient.startWorkflow.mockRejectedValue(
        new Error('Temporal not available'),
      );
      mercadoPagoService.createPreference.mockResolvedValue(mockPreference);
      paymentRepository.findById.mockResolvedValue({
        ...mockPayment,
        mercadoPagoPreferenceId: mockPreference.id,
      } as any);

      await useCase.execute(createPaymentDto);

      expect(mercadoPagoService.createPreference).toHaveBeenCalled();
      expect(paymentRepository.update).toHaveBeenCalledWith(mockPayment.id, {
        mercadoPagoPreferenceId: mockPreference.id,
      });
    });
  });
});
