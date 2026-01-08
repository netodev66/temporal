import {
  IsEnum,
  IsOptional,
  IsNumber,
  IsString,
  Matches,
  Min,
} from 'class-validator';
import { PaymentMethod, PaymentStatus } from '../../domain/enums/payment.enum';

export class UpdatePaymentDto {
  @IsOptional()
  @IsString({ message: 'CPF deve ser uma string' })
  @Matches(/^\d{11}$/, { message: 'CPF deve conter 11 dígitos numéricos' })
  cpf?: string;

  @IsOptional()
  @IsString({ message: 'Descrição deve ser uma string' })
  description?: string;

  @IsOptional()
  @IsNumber({}, { message: 'Valor deve ser um número' })
  @Min(0.01, { message: 'Valor deve ser maior que zero' })
  amount?: number;

  @IsOptional()
  @IsEnum(PaymentMethod, { message: 'Método de pagamento inválido' })
  paymentMethod?: PaymentMethod;

  @IsOptional()
  @IsEnum(PaymentStatus, { message: 'Status inválido' })
  status?: PaymentStatus;
}
