import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  ValidationPipe,
  HttpStatus,
  HttpCode,
} from '@nestjs/common';
import { CreatePaymentDto } from '../dtos/create-payment.dto';
import { UpdatePaymentDto } from '../dtos/update-payment.dto';
import { PaymentResponseDto } from '../dtos/payment-response.dto';
import { CreatePaymentUseCase } from '../../application/use-cases/create-payment.use-case';
import { UpdatePaymentUseCase } from '../../application/use-cases/update-payment.use-case';
import { GetPaymentUseCase } from '../../application/use-cases/get-payment.use-case';
import { ListPaymentsUseCase } from '../../application/use-cases/list-payments.use-case';
import { PaymentMethod } from '../../domain/enums/payment.enum';

@Controller('api/payment')
export class PaymentController {
  constructor(
    private readonly createPaymentUseCase: CreatePaymentUseCase,
    private readonly updatePaymentUseCase: UpdatePaymentUseCase,
    private readonly getPaymentUseCase: GetPaymentUseCase,
    private readonly listPaymentsUseCase: ListPaymentsUseCase,
  ) {}

  @Post()
  @HttpCode(HttpStatus.CREATED)
  async createPayment(
    @Body(new ValidationPipe()) createPaymentDto: CreatePaymentDto,
  ): Promise<PaymentResponseDto> {
    const payment = await this.createPaymentUseCase.execute(createPaymentDto);
    return PaymentResponseDto.fromEntity(payment);
  }

  @Put(':id')
  @HttpCode(HttpStatus.OK)
  async updatePayment(
    @Param('id') id: string,
    @Body(new ValidationPipe()) updatePaymentDto: UpdatePaymentDto,
  ): Promise<PaymentResponseDto> {
    const payment = await this.updatePaymentUseCase.execute(
      id,
      updatePaymentDto,
    );
    return PaymentResponseDto.fromEntity(payment);
  }

  @Get(':id')
  @HttpCode(HttpStatus.OK)
  async getPayment(@Param('id') id: string): Promise<PaymentResponseDto> {
    const payment = await this.getPaymentUseCase.execute(id);
    return PaymentResponseDto.fromEntity(payment);
  }

  @Get()
  @HttpCode(HttpStatus.OK)
  async listPayments(
    @Query('cpf') cpf?: string,
    @Query('paymentMethod') paymentMethod?: PaymentMethod,
  ): Promise<PaymentResponseDto[]> {
    const payments = await this.listPaymentsUseCase.execute({
      cpf,
      paymentMethod,
    });
    return payments.map((payment) => PaymentResponseDto.fromEntity(payment));
  }

  @Post('webhook/mercadopago')
  @HttpCode(HttpStatus.OK)
  async mercadoPagoWebhook(@Body() body: any): Promise<{ status: string }> {
    console.log('Mercado Pago webhook received:', body);

    if (body.type === 'payment' && body.data?.id) {
    }

    return { status: 'received' };
  }
}
