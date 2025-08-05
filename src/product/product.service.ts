import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';
import { UserEntity } from 'src/user/entities/user.entity';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductEntity)
    private productRepo: Repository<ProductEntity>,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async create(data: CreateProductDto, userId: string, filenames: string[]) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const product = new ProductEntity();
    product.description = data.description ?? '';
    product.name_product = data.name_product;
    product.stock = data.stock ?? 0;
    product.price = data.price;
    product.user = user;

    if (filenames && filenames.length > 0) {
      product.images = filenames;
    }

    return await this.productRepo.save(product);
  }

  async findAll(page: number = 1, limit: number = 5) {
    const [result, totalProduct] = await this.productRepo.findAndCount({
      relations: ['user'],
      skip: (page - 1) * limit,
      take: limit,
      order: {
        create_at: 'DESC',
      },
    });

    // return await this.productRepo.find({
    //   relations: ['user'],
    // });
    return {
      data: result,
      totalProduct,
      page,
      lastPage: Math.ceil(totalProduct / limit),
    };
  }

  async findOne(id: string) {
    const product = await this.productRepo.findOne({
      where: { id },
      relations: ['user'],
    });

    if (!product) throw new NotFoundException('Product tidak ditemukan');

    return product;
  }

  async update(id: string, updateProductDto: UpdateProductDto) {
    const check = await this.productRepo.findOne({ where: { id } });
    if (!check) throw new NotFoundException('Product tidak ditemukan');
    return await this.productRepo.update(id, updateProductDto);
  }

  async remove(id: string) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product tidak ditemukan');
    return await this.productRepo.softDelete(id);
  }
}
