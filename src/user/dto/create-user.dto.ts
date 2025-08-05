import { IsEmail, IsEmpty } from 'class-validator';

export class CreateUserDto {
  @IsEmpty()
  name: string;

  @IsEmail()
  email: string;

  @IsEmpty()
  password: string;
}
