import { Inject, Injectable, NotFoundException } from '@nestjs/common';
import { CreateAddressDto } from './dto/create-address.dto';
import { UpdateAddressDto } from './dto/update-address.dto';
import { InjectRepository } from '@nestjs/typeorm';
import { AddressEntity } from './entities/address.entity';
import { Repository } from 'typeorm';
import { UserEntity } from 'src/user/entities/user.entity';

@Injectable()
export class AddressService {
  constructor(
    @InjectRepository(AddressEntity)
    private addressRepo: Repository<AddressEntity>,

    @InjectRepository(UserEntity)
    private userRepo: Repository<UserEntity>,
  ) {}

  async create(createAddressDto: CreateAddressDto) {
    const { userId, ...addressData } = createAddressDto;

    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) {
      throw new NotFoundException('User tidak ditemukan');
    }

    const address = this.addressRepo.create({
      ...addressData,
      user,
    });
    return await this.addressRepo.save(address);
  }

  async findAll() {
    return await this.addressRepo.find();
  }

  async findOne(id: string) {
    return await this.addressRepo.findOne({
      where: { id },
      relations: ['user'],
    });
  }

  async findByUserId(userId: string): Promise<AddressEntity[]> {
    return this.addressRepo.find({
      where: {
        user: {
          id: userId,
        },
      },
      relations: ['user'],
    });
  }

  async findDefaultAddress(userId: string) {
    const address = await this.addressRepo.findOne({
      where: {
        user: { id: userId },
        default_address: true,
      },
    });

    if (!address) {
      throw new NotFoundException('Addres default tidak ditemukan');
    }

    return address;
  }

  async setDefaultAddress(addressId: string, userId: string) {
    const address = await this.addressRepo.findOne({
      where: { id: addressId, user: { id: userId } },
      relations: ['user'],
    });

    if (!address) {
      throw new NotFoundException(
        'Address tidak ditemukan dan bukan milik user ini',
      );
    }

    await this.addressRepo.update(
      { user: { id: userId } },
      { default_address: false },
    );

    address.default_address = true;
    return await this.addressRepo.save(address);
  }

  async setAsDefault(addressId: string) {
    const address = await this.addressRepo.findOne({
      where: { id: addressId },
      relations: ['user'],
    });
    if (!address) {
      throw new NotFoundException('Address tidak ditemukan');
    }

    await this.addressRepo.update(
      { user: address.user },
      { default_address: false },
    );

    address.default_address = true;
    return await this.addressRepo.save(address);
  }

  async update(id: string, updateAddressDto: UpdateAddressDto) {
    return await this.addressRepo.update(id, updateAddressDto);
  }

  async remove(id: string) {
    return await this.addressRepo.delete(id);
  }
}
