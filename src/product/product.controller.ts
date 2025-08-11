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
import { ensureFolderExists } from 'src/utils/file.utils';
import { Role } from 'src/common/enum/role.enum';
import { RolesGuard } from 'src/common/guards/roles.guard';
import { Roles } from 'src/common/decorators/roles.decorator';
import { Public } from 'src/common/decorators/public.decorator';

const allowedMimeTypes = [
  'image/png',
  'image/jpg',
  'video/mp4',
  'video/quicktime',
];
const allowedExtensions = ['.jpg', '.png', '.mp4', '.mov'];

const getFileSubFolder = (mimetype: string): string => {
  if (mimetype.startsWith('image/')) return 'images';
  if (mimetype.startsWith('video/')) return 'videos';
  return 'product';
};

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

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Post()
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images', maxCount: 5 }], {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          let folder = './uploads/products';

          if (['.jpg', '.png'].includes(ext)) {
            folder = './uploads/products/images';
          } else if (['.mp4', '.mov'].includes(ext)) {
            folder = './uploads/products/videos';
          }
          ensureFolderExists(folder);
          cb(null, folder);
        },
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
      files.images?.map(
        (file) =>
          `/uploads/products/${getFileSubFolder(file.mimetype)}/${file.filename}`,
      ) || [];
    return this.productService.create(body, userId, imagesPath);
  }

  @Get()
  @Public()
  findAll(@Query('page') page = 1, @Query('limit') limit = 5) {
    return this.productService.findAll(Number(page), Number(limit));
  }

  @Get(':id')
  @Public()
  findOne(@Param('id') id: string) {
    return this.productService.findOne(id);
  }

  @Get('category/:id')
  findByCategory(@Param('id') categoryId: string) {
    return this.productService.findByCategory(categoryId);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Put(':id')
  @UseInterceptors(
    FileFieldsInterceptor([{ name: 'images', maxCount: 5 }], {
      storage: diskStorage({
        destination: (req, file, cb) => {
          const ext = extname(file.originalname).toLowerCase();
          let folder = './uploads/products';

          if (['.jpg', '.png'].includes(ext)) {
            folder = './uploads/products/images';
          } else if (['.mp4', '.mov'].includes(ext)) {
            folder = './uploads/products/videos';
          }
          ensureFolderExists(folder);
          cb(null, folder);
        },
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
  async update(
    @Param('id') id: string,
    @UploadedFiles() files: { images?: Express.Multer.File[] },
    @Body() body: UpdateProductDto,
  ) {
    const imagesPath =
      files.images?.map(
        (file) =>
          `/uploads/products/${getFileSubFolder(file.mimetype)}/${file.filename}`,
      ) || [];
    return this.productService.update(id, body, imagesPath);
  }

  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.productService.remove(id);
  }
}
