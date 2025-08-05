import { TypeOrmModuleOptions } from '@nestjs/typeorm';
import { ConfigService } from '@nestjs/config';
import { UserEntity } from './user/entities/user.entity';
import { ProductEntity } from './product/entities/product.entity';
import { CartEntity } from './cart/entities/cart.entity';
import { OrderEntity } from './order/entities/order.entity';
import { OrderItemEntity } from './order/entities/order-item.entity';
import { PaymentEntity } from './payment/entities/payment.entity';

export const typeOrmConfig = (
  configService: ConfigService,
): TypeOrmModuleOptions => ({
  type: 'postgres',
  host: configService.get<string>('DB_HOST'),
  port: configService.get<number>('DB_PORT'),
  username: configService.get<string>('DB_USERNAME'),
  password: configService.get<string>('DB_PASSWORD'),
  database: configService.get<string>('DB_NAME'),
  entities: [
    UserEntity,
    ProductEntity,
    CartEntity,
    OrderEntity,
    OrderItemEntity,
    PaymentEntity,
  ],
  synchronize: true,
});
