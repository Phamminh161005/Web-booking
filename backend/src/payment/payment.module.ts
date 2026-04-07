import { Module } from '@nestjs/common';
import { PaymentService } from './payment.service';
import { PaymentController } from './payment.controller';
import { PrismaModule } from 'src/prisma/prisma.module'; // <-- Thêm dòng này
import { VnpayService } from './vnpay.service';
@Module({
  imports: [PrismaModule], // <-- Đưa vào đây
  controllers: [PaymentController],
  providers: [PaymentService, VnpayService],
})
export class PaymentModule {}
