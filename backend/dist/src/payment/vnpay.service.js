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
exports.VnpayService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const crypto = __importStar(require("crypto"));
const qs = __importStar(require("qs"));
const moment = __importStar(require("moment-timezone"));
let VnpayService = class VnpayService {
    configService;
    constructor(configService) {
        this.configService = configService;
    }
    buildPaymentUrl(bookingId, amount, ipAddr) {
        const tmnCode = this.configService.get('VNPAY_TMN_CODE');
        const secretKey = this.configService.get('VNPAY_HASH_SECRET');
        const vnpUrl = this.configService.get('VNPAY_URL');
        if (!tmnCode || !secretKey || !vnpUrl) {
            throw new Error('Thiếu cấu hình VNPAY trong file .env');
        }
        const appUrl = this.configService.get('APP_URL');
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
        let vnp_Params = {};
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
    verifyReturnUrl(query) {
        let vnpayParams = { ...query };
        const secureHash = String(vnpayParams['vnp_SecureHash']);
        delete vnpayParams['vnp_SecureHash'];
        delete vnpayParams['vnp_SecureHashType'];
        vnpayParams = this.sortObject(vnpayParams);
        const secretKey = this.configService.get('VNPAY_HASH_SECRET');
        if (!secretKey)
            throw new Error('Hệ thống lỗi cấu hình VNPAY_HASH_SECRET.');
        const signData = qs.stringify(vnpayParams, { encode: false });
        const hmac = crypto.createHmac('sha512', secretKey);
        const signed = hmac.update(Buffer.from(signData, 'utf-8')).digest('hex');
        if (secureHash === signed) {
            return {
                isSuccess: vnpayParams['vnp_ResponseCode'] === '00',
                orderId: String(vnpayParams['vnp_TxnRef']).split('-')[0],
                responseCode: String(vnpayParams['vnp_ResponseCode']),
                transactionNo: String(vnpayParams['vnp_TransactionNo'] || ''),
                bankCode: String(vnpayParams['vnp_BankCode'] || ''),
            };
        }
        else {
            throw new common_1.BadRequestException('Chữ ký bảo mật không hợp lệ! Có dấu hiệu gian lận.');
        }
    }
    sortObject(obj) {
        const sorted = {};
        const str = [];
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
};
exports.VnpayService = VnpayService;
exports.VnpayService = VnpayService = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], VnpayService);
//# sourceMappingURL=vnpay.service.js.map