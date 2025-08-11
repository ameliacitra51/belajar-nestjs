import { IsNotEmpty, IsUUID } from 'class-validator';

export class DirectOrderDto {
  @IsNotEmpty()
  @IsUUID()
  userId: string;

  @IsNotEmpty()
  productId: string;

  @IsNotEmpty()
  quantity: number;
}
