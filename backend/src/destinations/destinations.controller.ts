import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  UseGuards,
} from '@nestjs/common';

import { DestinationsService } from './destinations.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';

import { AuthGuard } from '@nestjs/passport';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('destinations')
export class DestinationsController {
  constructor(private readonly service: DestinationsService) {}

  // ai cũng xem được
  @Get()
  findAll() {
    return this.service.findAll();
  }

  // ai cũng xem được
  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.service.findOne(Number(id));
  }

  // ADMIN + AGENT tạo
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @Post()
  create(@Body() data: CreateDestinationDto) {
    return this.service.create(data);
  }

  // ADMIN + AGENT sửa
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN', 'AGENT')
  @Put(':id')
  update(@Param('id') id: string, @Body() data: UpdateDestinationDto) {
    return this.service.update(Number(id), data);
  }

  // chỉ ADMIN xóa
  @UseGuards(AuthGuard('jwt'), RolesGuard)
  @Roles('ADMIN')
  @Delete(':id')
  remove(@Param('id') id: string) {
    return this.service.remove(Number(id));
  }
}
