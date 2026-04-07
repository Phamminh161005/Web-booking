/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-call */
import { Injectable, BadRequestException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as crypto from 'crypto';
import * as qs from 'qs';
import * as moment from 'moment-timezone';

@Injectable()
export class VnpayService {
  constructor(private readonly configService: ConfigService) {}

  buildPaymentUrl(bookingId: number, amount: number, ipAddr: string): string {
    const tmnCode = this.configService.get<string>('VNPAY_TMN_CODE');
    const secretKey = this.configService.get<string>('VNPAY_HASH_SECRET');
    const vnpUrl = this.configService.get<string>('VNPAY_URL');

    if (!tmnCode || !secretKey || !vnpUrl) {
      throw new Error('Thiếu cấu hình VNPAY trong file .env');
    }

    const appUrl = this.configService.get<string>('APP_URL');
    if (!appUrl) {
      throw new Error('Thiếu biến APP_URL trong file .env');
    }
    const returnUrl = `${appUrl}/user/payment/vnpay-return`;

    const date = new Date();
    const createDate = moment
      .tz(date, 'Asia/Ho_Chi_Minh')
      .format('YYYYMMDDHHmmss');
    const expireDate = moment
      .tz(date, 'Asia/Ho_Chi_Minh')
      .add(15, 'minutes')
      .format('YYYYMMDDHHmmss');

    let vnp_Params: Record<string, string | number> = {};
    vnp_Params['vnp_Version'] = '2.1.0';
    vnp_Params['vnp_Command'] = 'pay';
    vnp_Params['vnp_TmnCode'] = tmnCode;
    vnp_Params['vnp_Locale'] = 'vn';
    vnp_Params['vnp_CurrCode'] = 'VND';
    vnp_Params['vnp_TxnRef'] = `${bookingId}-${createDate}`;
    vnp_Params['vnp_OrderInfo'] = `Thanh toan don dat tour ma ${bookingId}`;
    vnp_Params['vnp_OrderType'] = 'other';
    vnp_Params['vnp_Amount'] = amount * 100;
    vnp_Params['vnp_ReturnUrl'] = returnUrl;
    vnp_Params['vnp_IpAddr'] = ipAddr || '127.0.0.1';
    vnp_Params['vnp_CreateDate'] = createDate;
    vnp_Params['vnp_ExpireDate'] = expireDate;

    vnp_Params = this.sortObject(vnp_Params);

    const signData = qs.stringify(vnp_Params, { encode: false });
    const hmac = crypto.createHmac('sha512', secretKey);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    vnp_Params['vnp_SecureHash'] = signed;

    return vnpUrl + '?' + qs.stringify(vnp_Params, { encode: false });
  }

  // 👉 [NÂNG CẤP]: Khai báo rõ ràng cấu trúc trả về, lấy thêm transactionNo và bankCode
  verifyReturnUrl(query: Record<string, string>): {
    isSuccess: boolean;
    orderId: string;
    responseCode: string;
    transactionNo: string;
    bankCode: string;
  } {
    let vnpayParams = { ...query };
    const secureHash = String(vnpayParams['vnp_SecureHash']);

    delete vnpayParams['vnp_SecureHash'];
    delete vnpayParams['vnp_SecureHashType'];

    vnpayParams = this.sortObject(vnpayParams);

    const secretKey = this.configService.get<string>('VNPAY_HASH_SECRET');
    if (!secretKey) throw new Error('Hệ thống lỗi cấu hình VNPAY_HASH_SECRET.');

    const signData = qs.stringify(vnpayParams, { encode: false });
    const hmac = crypto.createHmac('sha512', secretKey);
    const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');

    if (secureHash === signed) {
      return {
        isSuccess: vnpayParams['vnp_ResponseCode'] === '00',
        orderId: String(vnpayParams['vnp_TxnRef']).split('-')[0],
        responseCode: String(vnpayParams['vnp_ResponseCode']),
        transactionNo: String(vnpayParams['vnp_TransactionNo'] || ''), // Mã tra soát VNPAY
        bankCode: String(vnpayParams['vnp_BankCode'] || ''), // Mã Ngân hàng (VD: NCB)
      };
    } else {
      throw new BadRequestException(
        'Chữ ký bảo mật không hợp lệ! Có dấu hiệu gian lận.',
      );
    }
  }

  private sortObject(obj: Record<string, string | number>) {
    const sorted: Record<string, string> = {};
    const str: string[] = [];
    for (const key in obj) {
      if (Object.prototype.hasOwnProperty.call(obj, key)) {
        str.push(encodeURIComponent(key));
      }
    }
    str.sort();
    for (let i = 0; i < str.length; i++) {
      const originalKey = decodeURIComponent(str[i]);
      const val = obj[originalKey];
      sorted[str[i]] = encodeURIComponent(String(val)).replace(/%20/g, '+');
    }
    return sorted;
  }
}
