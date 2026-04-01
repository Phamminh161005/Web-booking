import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';

@Injectable()
export class DestinationsService {
  constructor(private prisma: PrismaService) {}

  // tạo destination
  create(data: CreateDestinationDto) {
    return this.prisma.destination.create({
      data,
    });
  }

  // lấy tất cả destination
  findAll() {
    return this.prisma.destination.findMany({
      include: {
        tours: true,
      },
    });
  }

  // lấy theo id
  findOne(id: number) {
    return this.prisma.destination.findUnique({
      where: { id },
      include: {
        tours: true,
      },
    });
  }

  // update
  update(id: number, data: UpdateDestinationDto) {
    return this.prisma.destination.update({
      where: { id },
      data,
    });
  }

  // delete
  remove(id: number) {
    return this.prisma.destination.delete({
      where: { id },
    });
  }
}
