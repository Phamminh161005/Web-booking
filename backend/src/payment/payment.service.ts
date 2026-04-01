/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import * as crypto from 'crypto';
import * as qs from 'qs';

@Injectable()
export class PaymentService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------
  // 1. TẠO ĐƯỜNG LINK THANH TOÁN VNPAY
  // ---------------------------------------------------------
  async createPaymentUrl(bookingId: number, ipAddr: string) {
    const booking = await this.prisma.bookingTour.findUnique({
      where: { id: bookingId },
    });

    if (!booking) {
      throw new BadRequestException('Không tìm thấy đơn đặt tour này!');
    }
    if (booking.status !== 'PENDING') {
      throw new BadRequestException(
        'Đơn hàng này không ở trạng thái chờ thanh toán!',
      );
    }

    // Gắn thêm || '' để TypeScript yên tâm rằng chuỗi này không bao giờ bị undefined
    const tmnCode = process.env.VNPAY_TMN_CODE || '';
    const secretKey = process.env.VNPAY_HASH_SECRET || '';
    const vnpUrl = process.env.VNPAY_URL || '';
    const returnUrl = 'http://localhost:3000/payment/vnpay-return';

    // Dùng JavaScript thuần tạo định dạng YYYYMMDDHHmmss thay vì dùng thư viện moment
    const date = new Date();
    const utc = date.getTime() + date.getTimezoneOffset() * 60000;
    const vnTime = new Date(utc + 3600000 * 7); // Cố định cộng 7 tiếng
    const pad = (n: number) => (n < 10 ? '0' + n : n.toString());
    const createDate = `${vnTime.getFullYear()}${pad(vnTime.getMonth() + 1)}${pad(vnTime.getDate())}${pad(vnTime.getHours())}${pad(vnTime.getMinutes())}${pad(vnTime.getSeconds())}`;

    const amount = booking.totalPrice * 100;

    // Khai báo kiểu dữ liệu rõ ràng thay vì "any"
    let vnp_Params: Record<string, string | number> = {};

    vnp_Params['vnp_Version'] = '2.1.0';
    vnp_Params['vnp_Command'] = 'pay';
    vnp_Params['vnp_TmnCode'] = tmnCode;
    vnp_Params['vnp_Locale'] = 'vn';
    vnp_Params['vnp_CurrCode'] = 'VND';
    vnp_Params['vnp_TxnRef'] = `${bookingId}-${createDate}`;
    vnp_Params['vnp_OrderInfo'] = `Thanh toan don dat tour ma ${bookingId}`;
    vnp_Params['vnp_OrderType'] = 'other';
    vnp_Params['vnp_Amount'] = amount;
    vnp_Params['vnp_ReturnUrl'] = returnUrl;
    vnp_Params['vnp_IpAddr'] = ipAddr || '127.0.0.1';
    vnp_Params['vnp_CreateDate'] = createDate;

    // Sắp xếp dữ liệu
    vnp_Params = this.sortObject(vnp_Params);

    // Băm dữ liệu (Mã hóa)
    const signData = qs.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac('sha512', secretKey);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    vnp_Params['vnp_SecureHash'] = signed;

    // Xuất link
    const paymentUrl =
      vnpUrl + '?' + qs.stringify(vnp_Params, { encode: false });

    return {
      message: 'Tạo link thanh toán thành công',
      paymentUrl: paymentUrl,
    };
  }

  // --- HÀM HỖ TRỢ ĐÃ ĐƯỢC ÉP KIỂU NGHIÊM NGẶT ---
  private sortObject(obj: Record<string, string | number>) {
    const sorted: Record<string, string> = {};
    const str: string[] = [];
    let key: string;

    for (key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        str.push(encodeURIComponent(key));
      }
    }

    str.sort();

    for (let i = 0; i < str.length; i++) {
      const originalKey = decodeURIComponent(str[i]);
      const val = obj[originalKey];
      // Ép kiểu val về string để đưa vào URL
      sorted[str[i]] = encodeURIComponent(String(val)).replace(/%20/g, '+');
    }

    return sorted;
  }

  // ---------------------------------------------------------
  // 2. XỬ LÝ KẾT QUẢ TRẢ VỀ TỪ VNPAY (WEBHOOK / RETURN)
  // ---------------------------------------------------------
  async vnpayReturn(query: Record<string, string>) {
    // Tạo một bản sao của dữ liệu gửi về để xử lý an toàn
    let vnpayParams = { ...query };

    // Lấy chữ ký mà VNPAY gửi về để đối chiếu
    const secureHash = String(vnpayParams['vnp_SecureHash']);

    // Xóa chữ ký khỏi mảng để tính toán lại
    delete vnpayParams['vnp_SecureHash'];
    delete vnpayParams['vnp_SecureHashType'];

    // Sắp xếp lại dữ liệu y hệt như lúc gửi đi
    vnpayParams = this.sortObject(vnpayParams);

    const secretKey = process.env.VNPAY_HASH_SECRET || '';
    const signData = qs.stringify(vnpayParams, { encode: false });
    const hmac = crypto.createHmac('sha512', secretKey);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    // Kiểm tra xem chữ ký mình tự tính có khớp với chữ ký VNPAY gửi về không?
    if (secureHash === signed) {
      // Ép kiểu về chuỗi rồi tách lấy ID đơn hàng từ mã giao dịch
      const txnRef = String(vnpayParams['vnp_TxnRef']);
      const orderId = txnRef.split('-')[0];
      const responseCode = String(vnpayParams['vnp_ResponseCode']);

      const bookingId = Number(txnRef.split('-')[0]);
      const amount = Number(vnpayParams['vnp_Amount']) / 100;

      const booking = await this.prisma.bookingTour.findUnique({
        where: { id: bookingId },
      });

      if (!booking) {
        throw new BadRequestException('Booking không tồn tại');
      }

      // 🔥 chống sửa tiền
      if (booking.totalPrice !== amount) {
        throw new BadRequestException('Số tiền không hợp lệ!');
      }

      // 🔥 chống thanh toán lại
      if (booking.status === 'CONFIRMED') {
        return { message: 'Booking đã được thanh toán trước đó' };
      }
      // Mã 00 nghĩa là khách hàng ĐÃ THANH TOÁN THÀNH CÔNG
      if (responseCode === '00') {
        // TỰ ĐỘNG CẬP NHẬT TRẠNG THÁI ĐƠN HÀNG THÀNH CONFIRMED
        await this.prisma.bookingTour.update({
          where: { id: Number(orderId) },
          data: { status: 'CONFIRMED' },
        });
        return {
          message: 'Giao dịch thành công! Đơn hàng đã được xác nhận.',
          code: responseCode,
        };
      } else {
        return {
          message: 'Giao dịch thất bại hoặc bị khách hàng hủy.',
          code: responseCode,
        };
      }
    } else {
      throw new BadRequestException(
        'Chữ ký bảo mật không hợp lệ! Có dấu hiệu gian lận.',
      );
    }
  }
}
