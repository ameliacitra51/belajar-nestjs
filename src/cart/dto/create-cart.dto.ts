import { IsNotEmpty } from 'class-validator';

export class CreateCartDto {
  productId: string;

  @IsNotEmpty()
  quantity: number;
}
