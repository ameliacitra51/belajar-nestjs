import { Injectable, NotFoundException } from '@nestjs/common';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { ProductEntity } from './entities/product.entity';
import { UserEntity } from 'src/user/entities/user.entity';
import { deleteFile } from 'src/utils/file.utils';
import { join } from 'path';
import { CategoryEntity } from 'src/category/entities/category.entity';
import { CategoryService } from 'src/category/category.service';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(ProductEntity)
    private productRepo: Repository<ProductEntity>,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,

    @InjectRepository(CategoryEntity)
    private categoryRepo: Repository<CategoryEntity>,
  ) {}

  async create(data: CreateProductDto, userId: string, filenames: string[]) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new NotFoundException('User tidak ditemukan');

    const category = await this.categoryRepo.findOne({
      where: { id: data.category },
    });
    if (!category) throw new NotFoundException('Category tidak ditemukan');

    const product = new ProductEntity();
    product.description = data.description ?? '';
    product.name_product = data.name_product;
    product.stock = data.stock ?? 0;
    product.price = data.price;
    product.category = category;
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
      order: { create_at: 'DESC' },
    });

    // const baseUrl = process.env.BASE_URL || 'http://localhost:3000';
    result.forEach((product) => {
      if (product.images && product.images.length > 0) {
        product.images = product.images.map((img) =>
          img.startsWith('/') ? img : `/${img}`,
        );
      }
    });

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

  async findByCategory(categoryId: string): Promise<ProductEntity[]> {
    return this.productRepo.find({
      where: {
        category: {
          id: categoryId,
        },
      },
      relations: ['category'],
    });
  }

  async update(
    id: string,
    updateProductDto: UpdateProductDto,
    newFilenames?: string[],
  ) {
    const check = await this.productRepo.findOne({ where: { id } });
    if (!check) throw new NotFoundException('Product tidak ditemukan');

    check.name_product = updateProductDto.name_product ?? check.name_product;
    check.description = updateProductDto.description ?? check.description;
    check.stock = updateProductDto.stock ?? check.stock;
    check.price = updateProductDto.price ?? check.price;

    if (newFilenames && newFilenames.length > 0) {
      if (check.images && check.images.length > 0) {
        check.images.forEach((path) => {
          const fullPath = join(__dirname, '..', '..', path);
          deleteFile(fullPath);
        });
      }
      check.images = newFilenames;
    }

    return await this.productRepo.save(check);
  }

  async remove(id: string) {
    const product = await this.productRepo.findOne({ where: { id } });
    if (!product) throw new NotFoundException('Product tidak ditemukan');
    return await this.productRepo.softDelete(id);
  }
}
