import { Module } from '@nestjs/common';
import { TourService } from './tour.service';
import { TourController } from './tour.controller';
import { PrismaService } from 'src/prisma/prisma.service'; // <-- Sửa đường dẫn này cho khớp với máy bạn nhé

@Module({
  providers: [TourService, PrismaService], // <-- Cấp quyền cho Đầu bếp Tour gọi Phụ bếp Prisma
  controllers: [TourController],
})
export class TourModule {}
