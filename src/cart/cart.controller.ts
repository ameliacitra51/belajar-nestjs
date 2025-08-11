import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  UseGuards,
  Req,
  Put,
} from '@nestjs/common';
import { CartService } from './cart.service';
import { CreateCartDto } from './dto/create-cart.dto';
import { UpdateCartDto } from './dto/update-cart.dto';
import { JwtAuthGuard } from 'src/auth/jwt-auth.guard';

@Controller('cart')
@UseGuards(JwtAuthGuard)
export class CartController {
  constructor(private readonly cartService: CartService) {}

  @Post()
  add(@Req() req, @Body() dto: CreateCartDto) {
    return this.cartService.addToCart(req.user.id, dto);
  }

  @Get(':id')
  getUserCart(@Req() req) {
    return this.cartService.findUserCart(req.user.id);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() dto: UpdateCartDto) {
    return this.cartService.updateQuantity(id, dto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.cartService.remove(id);
  }
}
