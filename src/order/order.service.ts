import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { OrderEntity } from './entities/order.entity';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/user/entities/user.entity';
import { OrderItemEntity } from './entities/order-item.entity';
import { CartEntity } from 'src/cart/entities/cart.entity';
import { ProductEntity } from 'src/product/entities/product.entity';
import { DirectOrderDto } from './dto/direct-order.dto';

@Injectable()
export class OrderService {
  constructor(
    @InjectRepository(OrderEntity)
    private orderRepo: Repository<OrderEntity>,

    @InjectRepository(OrderItemEntity)
    private orderItemRepo: Repository<OrderItemEntity>,

    @InjectRepository(CartEntity)
    private cartRepo: Repository<CartEntity>,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(ProductEntity)
    private productRepo: Repository<ProductEntity>,
  ) {}

  async checkout(userId: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const cartItems = await this.cartRepo.find({
      where: { user: { id: userId } },
      relations: ['product'],
    });

    if (cartItems.length === 0) throw new NotFoundException('Keranjang kosong');

    let total = 0;
    const orderItems = cartItems.map((item) => {
      total += item.product.price * item.quantity;
      item.product.stock -= item.quantity;
      const orderItem = new OrderItemEntity();
      orderItem.product = item.product;
      orderItem.quantity = item.quantity;
      orderItem.price = item.product.price;
      return orderItem;
    });

    await this.productRepo.save(cartItems.map((item) => item.product));

    const order = this.orderRepo.create({
      user,
      items: orderItems,
      totalPrice: total,
    });

    await this.cartRepo.remove(cartItems);
    return this.orderRepo.save(order);
  }

  async directOrder(dto: DirectOrderDto) {
    const user = await this.userRepo.findOne({ where: { id: dto.userId } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const product = await this.productRepo.findOne({
      where: { id: dto.productId },
    });
    if (!product) throw new NotFoundException('Product tidak ditemukan');

    if (product.stock < dto.quantity)
      throw new NotFoundException('Stock tidak cukup');
    product.stock -= dto.quantity;
    await this.productRepo.save(product);

    const orderItem = new OrderItemEntity();
    orderItem.product = product;
    orderItem.quantity = dto.quantity;
    orderItem.price = product.price;
    const order = this.orderRepo.create({
      user,
      items: [orderItem],
      totalPrice: product.price * dto.quantity,
    });

    const saveOrder = await this.orderRepo.save(order);
    orderItem.order = saveOrder;
    await this.orderItemRepo.save(orderItem);

    return saveOrder;
  }

  async getUserOrders(userId: string) {
    const orders = await this.orderRepo.find({
      where: { user: { id: userId } },
      relations: ['items', 'items.product'],
      order: { create_at: 'DESC' },
    });
    return orders;
  }
}
