/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Post,
  Body,
  Req,
  UseGuards,
  Get,
  Query,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiProperty,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import type { Request } from 'express'; // <-- Thêm chữ "type" ở đây để chữa lỗi

// Lớp phụ trợ nhỏ để hiển thị ô nhập liệu trên Swagger
class CreatePaymentDto {
  @ApiProperty({
    example: 1,
    description: 'ID của Đơn đặt tour cần thanh toán',
  })
  bookingId!: number;
}

@ApiTags('Payment (Thanh toán VNPay)')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-url')
  @ApiBearerAuth('JWT-auth') // Yêu cầu đăng nhập
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Tạo đường link thanh toán VNPay' })
  createPaymentUrl(@Body() dto: CreatePaymentDto, @Req() req: Request) {
    // Tự động lấy địa chỉ IP của mạng máy tính khách hàng (VNPay bắt buộc phải có)
    const ipAddr =
      req.headers['x-forwarded-for'] ||
      req.socket.remoteAddress ||
      req.ip ||
      '127.0.0.1';

    // Gọi sang thuật toán Service bạn vừa viết
    return this.paymentService.createPaymentUrl(
      dto.bookingId,
      ipAddr as string,
    );
  }
  @Get('vnpay-return')
  @ApiOperation({ summary: 'Trạm hứng kết quả trả về từ VNPay' })
  vnpayReturn(@Query() query: Record<string, string>) {
    // <-- Sửa chữ any ở đây
    return this.paymentService.vnpayReturn(query);
  }
}
