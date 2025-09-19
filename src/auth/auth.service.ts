import {
  Injectable,
  UnauthorizedException,
  BadRequestException,
} from '@nestjs/common';
import { LoginDto } from './dto/login.dto';
import { RegisterDto } from './dto/register.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/user/entities/user.entity';
import * as bcrypt from 'bcrypt';
import { JwtService } from '@nestjs/jwt';

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
    private jwtService: JwtService,
  ) {}

  async register(data: RegisterDto) {
    const userExist = await this.userRepo.findOneBy({ email: data.email });
    if (userExist) {
      throw new BadRequestException('Email sudah terdaftar');
    }

    const hashedPassword = await bcrypt.hash(data.password, 10);
    const newUser = this.userRepo.create({ ...data, password: hashedPassword });
    await this.userRepo.save(newUser);

    const payload = {
      sub: newUser.id,
      email: newUser.email,
      role: newUser.role,
    };
    const token = this.jwtService.sign(payload);

    return {
      status: 201,
      message: 'Register berhasil',
      data: {
        token,
        user: {
          id: newUser.id,
          name: newUser.name,
          email: newUser.email,
          password: newUser.password,
          role: newUser.role,
        },
      },
    };
  }

  async login(data: LoginDto) {
    console.log('Login attempt:', data);
    const user = await this.userRepo.findOneBy({ email: data.email });
    console.log('User found:', user);

    if (!user) {
      throw new UnauthorizedException('Email tidak ditemukan');
    }

    if (!user.password) {
      throw new UnauthorizedException(
        'Akun ini terdaftar lewat Google, silakan login menggunakan Google OAuth',
      );
    }

    const isMatch = await bcrypt.compare(data.password, user.password);
    if (!isMatch) {
      throw new UnauthorizedException('Password salah');
    }

    const payload = {
      sub: user.id,
      email: user.email,
      role: user.role,
    };
    const token = this.jwtService.sign(payload);

    return {
      status: 201,
      message: 'Login berhasil',
      data: {
        token,
        user: {
          id: user.id,
          name: user.name,
          email: user.email,
          role: user.role,
        },
      },
    };
  }

  // async loginWithGoogle(token: string) {
  //   const ticket = await this.client.verifyIdToken({
  //     idToken: token,
  //     audience: process.env.GOOGLE_CLIENT_ID as string,
  //   });

  //   const payload = ticket.getPayload();

  //   if (!payload || !payload.email || !payload.name) {
  //     throw new BadRequestException(
  //       'Token Google tidak valid atau data user tidak lengkap',
  //     );
  //   }

  //   const email = payload.email;
  //   // const name = payload.name;
  //   const name = payload.name;

  //   let user = await this.userRepo.findOneBy({ email });
  //   if (!user) {
  //     user = this.userRepo.create({ email, name, password: null });
  //     await this.userRepo.save(user);
  //   }

  //   const accessToken = this.jwtService.sign({
  //     sub: user.id,
  //     email: user.email,
  //   });

  //   return { accessToken, user };
  // }
}
