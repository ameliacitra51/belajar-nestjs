import { IsNotEmpty, IsUUID } from 'class-validator';

export class CreateCartDto {
  @IsUUID()
  productId: string;

  @IsNotEmpty()
  quantity: number;
}
