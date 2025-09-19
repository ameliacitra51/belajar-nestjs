import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Put,
} from '@nestjs/common';
import { AddressService } from './address.service';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';

@Controller('address')
export class AddressController {
  constructor(private readonly addressService: AddressService) {}

  @Post()
  create(@Body() createAddressDto: CreateAddressDto) {
    return this.addressService.create(createAddressDto);
  }

  @Get()
  findAll() {
    return this.addressService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.addressService.findOne(id);
  }

  @Get('user/:id')
  findByUserId(@Param('id') userId: string) {
    return this.addressService.findByUserId(userId);
  }

  @Get('default/:userId')
  findDefaultAddress(@Param('userId') userId: string) {
    return this.addressService.findDefaultAddress(userId);
  }

  @Put('set-default/:id')
  setAsDefault(@Param('id') id: string) {
    return this.addressService.setAsDefault(id);
  }

  @Put('default/:id') 
  setDefaultAddress(
    @Param('id') addressId: string,
    @Body('userId') userId: string,
  ) {
    return this.addressService.setDefaultAddress(addressId, userId);
  }

  @Put(':id')
  update(@Param('id') id: string, @Body() updateAddressDto: UpdateAddressDto) {
    return this.addressService.update(id, updateAddressDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.addressService.remove(id);
  }
}
