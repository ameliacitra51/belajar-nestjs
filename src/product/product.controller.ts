import {
  Controller,
  Get,
  Post,
  Body,
  Put,
  Param,
  Delete,
  UseGuards,
  Req,
  Query,
  UseInterceptors,
  UploadedFiles,
  BadRequestException,
} from '@nestjs/common';
import { ProductService } from './product.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';
import { FileFieldsInterceptor } from '@nestjs/platform-express';
import { extname } from 'path';
import { diskStorage } from 'multer';

const allowedMimeTypes = [
  'image/png',
  'image/jpg',
  'video/mp4',
  'video/quicktime',
];
const allowedExtensions = ['.jpg', '.png', '.mp4', '.mov'];

const imageFileFilter = (req, file, callback) => {
  const fileExt = extname(file.originalname).toLowerCase();
  const mimetype = file.mimetype.toLowerCase();

  console.log('Ext:', fileExt);
  console.log('Mime:', mimetype);

  if (!allowedMimeTypes.includes(mimetype)) {
    return callback(
      new BadRequestException('File mimetype tidak valid'),
      false,
    );
  }

  if (!allowedExtensions.includes(fileExt)) {
    return callback(
      new BadRequestException('Ekstensi file tidak diizinkan'),
      false,
    );
  }

  callback(null, true);
};

const maxSize = 100 * 1024 * 1024;

@Controller('product')
export class ProductController {
  constructor(private readonly productService: ProductService) {}

  @UseGuards(JwtAuthGuard)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images', maxCount: 5 }], {
      storage: diskStorage({
        destination: './uploads/products',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
        },
      }),
      fileFilter: imageFileFilter,
      limits: {
        fileSize: maxSize,
      },
    }),
  )
  async createProduct(
    @UploadedFiles() files: { images?: Express.Multer.File[] },
    @Body() body: CreateProductDto,
    @Req() req,
  ) {
    const userId = req.user.id;
    const imagesPath =
      files.images?.map((file) => `/uploads/products/${file.filename}`) || [];
    return this.productService.create(body, userId, imagesPath);
  }

  @Get()
  findAll(@Query('page') page = 1, @Query('limit') limit = 5) {
    return this.productService.findAll(Number(page), Number(limit));
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateProductDto: UpdateProductDto) {
    return this.productService.update(id, updateProductDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}
