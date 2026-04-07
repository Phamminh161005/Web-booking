/* eslint-disable @typescript-eslint/no-unused-vars */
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
  Request,
  BadRequestException,
} from '@nestjs/common';
import { PaymentService } from './payment.service';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiProperty,
  ApiResponse,
} from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { CreatePaymentDto } from './dto/create-payment.dto';

@ApiTags('Payment (Thanh toán VNPay)')
@Controller('payment')
export class PaymentController {
  constructor(private readonly paymentService: PaymentService) {}

  @Post('create-url')
  @ApiBearerAuth('JWT-auth')
  @UseGuards(AuthGuard('jwt'))
  @ApiOperation({ summary: 'Tạo đường link thanh toán VNPay' })
  @ApiResponse({ status: 201, description: 'Tạo link thành công' })
  @ApiResponse({
    status: 400,
    description: 'Dữ liệu đầu vào không hợp lệ hoặc Đơn hàng không khả dụng',
  })
  createPaymentUrl(@Body() dto: CreatePaymentDto, @Request() req: AuthRequest) {
    let ipAddr =
      req.headers['x-forwarded-for'] ||
      req.socket.remoteAddress ||
      req.ip ||
      '127.0.0.1';

    // Nếu đi qua Proxy, IP có thể là 1 mảng (Array). Ta chỉ lấy cái IP đầu tiên thật của khách.
    if (Array.isArray(ipAddr)) {
      ipAddr = ipAddr[0];
    } else if (typeof ipAddr === 'string' && ipAddr.includes(',')) {
      ipAddr = ipAddr.split(',')[0];
    }

    if (typeof dto.bookingId !== 'number') {
      throw new BadRequestException('bookingId is required');
    }

    return this.paymentService.createPaymentUrl(
      dto.bookingId,
      req.user.id,
      ipAddr,
    );
  }

  @Get('vnpay-return')
  @ApiOperation({ summary: 'Trạm hứng kết quả trả về từ VNPay (Return URL)' })
  @ApiResponse({ status: 200, description: 'Xử lý giao dịch thành công' })
  vnpayReturn(@Query() query: Record<string, string>) {
    return this.paymentService.vnpayReturn(query);
  }

  @Get('vnpay-ipn')
  @ApiOperation({
    summary: 'Webhook IPN: VNPAY gọi ngầm để chốt đơn (Bắt buộc)',
  })
  @ApiResponse({ status: 200, description: 'Đã nhận thông báo từ VNPAY' })
  vnpayIpn(@Query() query: Record<string, string>) {
    return this.paymentService.vnpayIpn(query);
  }
}
