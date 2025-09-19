import {
  Controller,
  Get,
  Post,
  Body,
  Patch,
  Param,
  Delete,
  Res,
  Query,
} from '@nestjs/common';
import { UserService } from './user.service';
import { CreateUserDto } from './dto/create-user.dto';
import { UpdateUserDto } from './dto/update-user.dto';
import { Parser } from 'json2csv';
import { Response } from 'express';
import * as XLSX from 'xlsx';
import { error } from 'console';
import * as QRCode from 'qrcode';

@Controller('user')
export class UserController {
  constructor(private readonly userService: UserService) {}

  @Post()
  async create(@Body() createUserDto: CreateUserDto) {
    return await this.userService.create(createUserDto);
  }

  @Get()
  findAll() {
    return this.userService.findAll();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.userService.findOne(id);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() updateUserDto: UpdateUserDto) {
    return this.userService.update(id, updateUserDto);
  }

  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.userService.remove(id);
  }

  @Get('export/csv')
  async exportCsv(@Res() res: Response) {
    const dataCsv = await this.userService.findAll();

    const parser = new Parser();
    const csv = parser.parse(dataCsv);

    res.header('Content-Type', 'text/csv');
    res.attachment('users.csv');
    res.send(csv);
  }

  @Get('export/excel')
  async exportExcel(@Res() res: Response) {
    const dataExcel = await this.userService.findAll();

    const worksheet = XLSX.utils.json_to_sheet(dataExcel);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'Users');

    const buffer = XLSX.write(workbook, { bookType: 'xls', type: 'buffer' });

    res.header(
      'Content-Type',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    );

    res.attachment('users.xlsx');
    res.send(buffer);
  }

  @Get(':id/qrcode')
  async generateQr(@Param('id') id: string, @Res() res: Response) {
    try {
      const user = await this.userService.findOne(id);
      if (!user) {
        return res.status(404).send('User tidak ditemukan');
      }

      const payload = JSON.stringify({
        id: user.id,
        name: user.name,
        email: user.email,
      });

      const qrBuffer = await QRCode.toBuffer(payload, { type: 'png' });

      res.header('Content-Type', 'image/png');
      res.setHeader('Content-Disposition', 'inline; filename=qrcode.png');
      res.send(qrBuffer);
    } catch (error) {
      console.error(error);
      res.status(500).send('Terjadi kesalahan saatgenerate Qr code');
    }
  }

  @Get('qrcode-base64')
  async generateQrBase(@Query('text') text: string) {
    if (!text) {
      return { error: 'Query param "text" wajib di isi' };
    }

    const qrDataUrl = await QRCode.toDataURL(text);
    return { qr: qrDataUrl };
  }
}
