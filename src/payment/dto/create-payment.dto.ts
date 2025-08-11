import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreatePaymentDto {
  @IsUUID()
  orderId: string;

  @IsNotEmpty()
  metode: string;
}
