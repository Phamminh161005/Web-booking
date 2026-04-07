/* eslint-disable @typescript-eslint/no-unused-vars */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import {
  Injectable,
  BadRequestException,
  ConflictException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { VnpayService } from './vnpay.service';
import { BookingStatus, PaymentStatus } from '@prisma/client';

@Injectable()
export class PaymentService {
  private readonly logger = new Logger(PaymentService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly vnpayService: VnpayService,
  ) {}

  /**
   * Chỉ chủ booking (userId khớp JWT) mới được tạo link thanh toán.
   */
  async createPaymentUrl(bookingId: number, userId: number, ipAddr: string) {
    const booking = await this.prisma.bookingTour.findFirst({
      where: { id: bookingId, userId },
    });

    if (!booking) {
      throw new NotFoundException('Không tìm thấy đơn đặt tour này!');
    }

    if (booking.status !== BookingStatus.PENDING) {
      throw new BadRequestException(
        'Đơn hàng này không ở trạng thái chờ thanh toán!',
      );
    }

    const paymentUrl = this.vnpayService.buildPaymentUrl(
      bookingId,
      booking.totalPrice,
      ipAddr,
    );

    return { message: 'Tạo link thanh toán thành công', paymentUrl };
  }

  async vnpayReturn(query: Record<string, string>) {
    const result = this.vnpayService.verifyReturnUrl(query);
    const orderIdNum = Number(result.orderId);

    const booking = await this.prisma.bookingTour.findUnique({
      where: { id: orderIdNum },
      include: { user: true },
    });

    if (!booking) {
      throw new BadRequestException('Đơn hàng không tồn tại trên hệ thống!');
    }

    if (result.isSuccess) {
      if (booking.status === BookingStatus.CONFIRMED) {
        this.logger.warn(
          `Đơn hàng #${orderIdNum} đã được thanh toán trước đó. Bỏ qua update.`,
        );
        return {
          message:
            'Giao dịch thành công! Đơn hàng đã được xác nhận (Đã xử lý trước đó).',
          code: result.responseCode,
        };
      }

      await this.confirmPayment(orderIdNum, booking, result);

      this.logger.log(
        `[Return URL - Thành công] Booking #${orderIdNum} thanh toán ${booking.totalPrice} VND qua ${result.bankCode}.`,
      );
      return {
        message: 'Giao dịch thành công! Đơn hàng đã được xác nhận.',
        code: result.responseCode,
      };
    }

    this.logger.warn(
      `[Return URL - Thất bại/Hủy] Booking #${orderIdNum} - Mã lỗi VNPAY: ${result.responseCode}`,
    );
    return {
      message: 'Giao dịch thất bại hoặc bị khách hàng hủy.',
      code: result.responseCode,
    };
  }

  async vnpayIpn(query: Record<string, string>) {
    try {
      const result = this.vnpayService.verifyReturnUrl(query);
      const orderIdNum = Number(result.orderId);

      const booking = await this.prisma.bookingTour.findUnique({
        where: { id: orderIdNum },
      });

      if (!booking) {
        this.logger.warn(
          `[IPN - Bất thường] VNPAY gọi webhook cho đơn hàng không tồn tại: #${orderIdNum}`,
        );
        return { RspCode: '01', Message: 'Order not found' };
      }

      if (booking.status !== BookingStatus.PENDING) {
        return { RspCode: '02', Message: 'Order already confirmed' };
      }

      if (result.isSuccess) {
        await this.confirmPayment(orderIdNum, booking, result);

        this.logger.log(
          `[IPN - Thành công] Máy chủ VNPAY xác nhận giao dịch #${result.transactionNo} cho đơn #${orderIdNum}.`,
        );
      } else {
        this.logger.warn(
          `[IPN - Thất bại] Máy chủ VNPAY báo giao dịch lỗi cho đơn #${orderIdNum}. Mã lỗi: ${result.responseCode}`,
        );

        // Nếu thanh toán thất bại, KHÔNG hủy đơn ngay để khách có cơ hội thử lại thẻ khác.
        // Cứ để đó, Cronjob của chúng ta sẽ tự dọn dẹp khi hết 15 phút.
      }

      return { RspCode: '00', Message: 'Confirm Success' };
    } catch (error: unknown) {
      const errorMessage =
        error instanceof Error ? error.message : String(error);

      this.logger.error(
        `[IPN - CẢNH BÁO HACKER] Chữ ký không hợp lệ! Dữ liệu: ${JSON.stringify(
          query,
        )} - Chi tiết: ${errorMessage}`,
      );
      return { RspCode: '97', Message: 'Invalid signature' };
    }
  }

  private async confirmPayment(orderIdNum: number, booking: any, result: any) {
    const pointsEarned = Math.floor(booking.totalPrice / 100000);

    await this.prisma.$transaction(async (tx) => {
      // 1. Cập nhật trạng thái đơn hàng (Chỉ update nếu đang PENDING)
      await tx.bookingTour.update({
        where: { id: orderIdNum },
        data: { status: BookingStatus.CONFIRMED },
      });

      // 2. Lưu hóa đơn (Sử dụng upsert để tránh lỗi gọi IPN trùng lặp)
      await tx.payment.upsert({
        where: { transactionNo: result.transactionNo },
        update: {}, // Nếu tồn tại rồi thì không làm gì cả
        create: {
          bookingId: orderIdNum,
          amount: booking.totalPrice,
          method: 'VNPAY',
          status: PaymentStatus.SUCCESS,
          transactionNo: result.transactionNo,
          bankCode: result.bankCode,
          payDate: new Date(),
        },
      });

      // 3. Xử lý điểm thưởng và hạng thành viên
      if (pointsEarned > 0) {
        const user = await tx.user.findUnique({
          where: { id: booking.userId },
          select: { id: true, point: true, membershipTier: true },
        });

        if (user) {
          const newTotalPoint = user.point + pointsEarned;
          let newTier = user.membershipTier;

          // Logic xét hạng linh hoạt
          const tiers = [
            { name: 'DIAMOND', min: 5000 },
            { name: 'GOLD', min: 1000 },
            // { name: 'SILVER', min: 500 }, // Dễ dàng thêm hạng mới ở đây
          ];

          for (const t of tiers) {
            if (newTotalPoint >= t.min) {
              newTier = t.name;
              break; // Lấy hạng cao nhất thỏa mãn
            }
          }

          await tx.user.update({
            where: { id: user.id },
            data: {
              point: newTotalPoint,
              membershipTier: newTier,
            },
          });
        }
      }
    });
  }
}
