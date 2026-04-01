"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const crypto = __importStar(require("crypto"));
const qs = __importStar(require("qs"));
let PaymentService = class PaymentService {
    prisma;
    constructor(prisma) {
        this.prisma = prisma;
    }
    async createPaymentUrl(bookingId, ipAddr) {
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id: bookingId },
        });
        if (!booking) {
            throw new common_1.BadRequestException('Không tìm thấy đơn đặt tour này!');
        }
        if (booking.status !== 'PENDING') {
            throw new common_1.BadRequestException('Đơn hàng này không ở trạng thái chờ thanh toán!');
        }
        const tmnCode = process.env.VNPAY_TMN_CODE || '';
        const secretKey = process.env.VNPAY_HASH_SECRET || '';
        const vnpUrl = process.env.VNPAY_URL || '';
        const returnUrl = 'http://localhost:3000/payment/vnpay-return';
        const date = new Date();
        const utc = date.getTime() + date.getTimezoneOffset() * 60000;
        const vnTime = new Date(utc + 3600000 * 7);
        const pad = (n) => (n < 10 ? '0' + n : n.toString());
        const createDate = `${vnTime.getFullYear()}${pad(vnTime.getMonth() + 1)}${pad(vnTime.getDate())}${pad(vnTime.getHours())}${pad(vnTime.getMinutes())}${pad(vnTime.getSeconds())}`;
        const amount = booking.totalPrice * 100;
        let vnp_Params = {};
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
        vnp_Params = this.sortObject(vnp_Params);
        const signData = qs.stringify(vnp_Params, { encode: false });
        const hmac = crypto.createHmac('sha512', secretKey);
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
        vnp_Params['vnp_SecureHash'] = signed;
        const paymentUrl = vnpUrl + '?' + qs.stringify(vnp_Params, { encode: false });
        return {
            message: 'Tạo link thanh toán thành công',
            paymentUrl: paymentUrl,
        };
    }
    sortObject(obj) {
        const sorted = {};
        const str = [];
        let key;
        for (key in obj) {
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
    async vnpayReturn(query) {
        let vnpayParams = { ...query };
        const secureHash = String(vnpayParams['vnp_SecureHash']);
        delete vnpayParams['vnp_SecureHash'];
        delete vnpayParams['vnp_SecureHashType'];
        vnpayParams = this.sortObject(vnpayParams);
        const secretKey = process.env.VNPAY_HASH_SECRET || '';
        const signData = qs.stringify(vnpayParams, { encode: false });
        const hmac = crypto.createHmac('sha512', secretKey);
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
        if (secureHash === signed) {
            const txnRef = String(vnpayParams['vnp_TxnRef']);
            const orderId = txnRef.split('-')[0];
            const responseCode = String(vnpayParams['vnp_ResponseCode']);
            const bookingId = Number(txnRef.split('-')[0]);
            const amount = Number(vnpayParams['vnp_Amount']) / 100;
            const booking = await this.prisma.bookingTour.findUnique({
                where: { id: bookingId },
            });
            if (!booking) {
                throw new common_1.BadRequestException('Booking không tồn tại');
            }
            if (booking.totalPrice !== amount) {
                throw new common_1.BadRequestException('Số tiền không hợp lệ!');
            }
            if (booking.status === 'CONFIRMED') {
                return { message: 'Booking đã được thanh toán trước đó' };
            }
            if (responseCode === '00') {
                await this.prisma.bookingTour.update({
                    where: { id: Number(orderId) },
                    data: { status: 'CONFIRMED' },
                });
                return {
                    message: 'Giao dịch thành công! Đơn hàng đã được xác nhận.',
                    code: responseCode,
                };
            }
            else {
                return {
                    message: 'Giao dịch thất bại hoặc bị khách hàng hủy.',
                    code: responseCode,
                };
            }
        }
        else {
            throw new common_1.BadRequestException('Chữ ký bảo mật không hợp lệ! Có dấu hiệu gian lận.');
        }
    }
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map