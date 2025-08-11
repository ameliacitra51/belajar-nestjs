import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Req,
  UseGuards,
} from '@nestjs/common';
import { OrderService } from './order.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderDto } from './dto/update-order.dto';
import { AuthGuard } from '@nestjs/passport';
import { DirectOrderDto } from './dto/direct-order.dto';

@Controller('order')
export class OrderController {
  constructor(private readonly orderService: OrderService) {}

  @Post('checkout/:userId')
  async checkout(@Param('userId') userId: string) {
    return this.orderService.checkout(userId);
  }

  @Post('direct-order')
  async directOrder(@Body() dto: DirectOrderDto) {
    return this.orderService.directOrder(dto);
  }

  @Get('history')
  @UseGuards(AuthGuard('jwt'))
  async getHistory(@Req() req) {
    const userId = req.user.id;
    return this.orderService.getUserOrders(userId);
  }
}
