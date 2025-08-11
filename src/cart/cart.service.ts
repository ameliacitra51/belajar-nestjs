import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateCartDto } from './dto/create-cart.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { CartEntity } from './entities/cart.entity';
import { Repository } from 'typeorm';
import { ProductEntity } from 'src/product/entities/product.entity';
import { UserEntity } from 'src/user/entities/user.entity';
import { UpdateCartDto } from './dto/update-cart.dto';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartEntity)
    private cartRepo: Repository<CartEntity>,

    @InjectRepository(ProductEntity)
    private productRepo: Repository<ProductEntity>,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async addToCart(userId: string, dto: CreateCartDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    const product = await this.productRepo.findOne({
      where: { id: dto.productId },
    });

    console.log('DTO:', dto.productId);
    console.log('Product:', product?.id);

    if (!user || !product)
      throw new NotFoundException('User atau Product tidak ditemuka');

    const existing = await this.cartRepo.findOne({
      where: { user: { id: userId }, product: { id: dto.productId } },
    });

    if (existing) {
      existing.quantity += dto.quantity;
      return this.cartRepo.save(existing);
    }

    const cartItem = this.cartRepo.create({
      user,
      product,
      quantity: dto.quantity,
    });
    return this.cartRepo.save(cartItem);
  }

  async findUserCart(userId: string) {
    return this.cartRepo.find({
      where: { user: { id: userId } },
      relations: ['product'],
    });
  }

  async updateQuantity(cartId: string, dto: UpdateCartDto) {
    const cartItems = await this.cartRepo.findOne({ where: { id: cartId } });
    if (!cartItems) throw new NotFoundException('Item tidak ditemukan');

    cartItems.quantity = dto.quantity;
    console.log('cartItems:', cartItems);
    return this.cartRepo.save(cartItems);
  }

  async remove(cartId: string) {
    const cartItem = await this.cartRepo.findOne({ where: { id: cartId } });
    if (!cartItem) throw new NotFoundException('Item tidak ditemukan');
    await this.cartRepo.softDelete(cartId);
    return cartItem;
  }
}
