"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentController = void 0;
const common_1 = require("@nestjs/common");
const payment_service_1 = require("./payment.service");
const swagger_1 = require("@nestjs/swagger");
const passport_1 = require("@nestjs/passport");
const create_payment_dto_1 = require("./dto/create-payment.dto");
let PaymentController = class PaymentController {
    paymentService;
    constructor(paymentService) {
        this.paymentService = paymentService;
    }
    createPaymentUrl(dto, req) {
        let ipAddr = req.headers['x-forwarded-for'] ||
            req.socket.remoteAddress ||
            req.ip ||
            '127.0.0.1';
        if (Array.isArray(ipAddr)) {
            ipAddr = ipAddr[0];
        }
        else if (typeof ipAddr === 'string' && ipAddr.includes(',')) {
            ipAddr = ipAddr.split(',')[0];
        }
        if (typeof dto.bookingId !== 'number') {
            throw new common_1.BadRequestException('bookingId is required');
        }
        return this.paymentService.createPaymentUrl(dto.bookingId, req.user.id, ipAddr);
    }
    vnpayReturn(query) {
        return this.paymentService.vnpayReturn(query);
    }
    vnpayIpn(query) {
        return this.paymentService.vnpayIpn(query);
    }
};
exports.PaymentController = PaymentController;
__decorate([
    (0, common_1.Post)('create-url'),
    (0, swagger_1.ApiBearerAuth)('JWT-auth'),
    (0, common_1.UseGuards)((0, passport_1.AuthGuard)('jwt')),
    (0, swagger_1.ApiOperation)({ summary: 'Tạo đường link thanh toán VNPay' }),
    (0, swagger_1.ApiResponse)({ status: 201, description: 'Tạo link thành công' }),
    (0, swagger_1.ApiResponse)({
        status: 400,
        description: 'Dữ liệu đầu vào không hợp lệ hoặc Đơn hàng không khả dụng',
    }),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Request)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [create_payment_dto_1.CreatePaymentDto, Object]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "createPaymentUrl", null);
__decorate([
    (0, common_1.Get)('vnpay-return'),
    (0, swagger_1.ApiOperation)({ summary: 'Trạm hứng kết quả trả về từ VNPay (Return URL)' }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Xử lý giao dịch thành công' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "vnpayReturn", null);
__decorate([
    (0, common_1.Get)('vnpay-ipn'),
    (0, swagger_1.ApiOperation)({
        summary: 'Webhook IPN: VNPAY gọi ngầm để chốt đơn (Bắt buộc)',
    }),
    (0, swagger_1.ApiResponse)({ status: 200, description: 'Đã nhận thông báo từ VNPAY' }),
    __param(0, (0, common_1.Query)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], PaymentController.prototype, "vnpayIpn", null);
exports.PaymentController = PaymentController = __decorate([
    (0, swagger_1.ApiTags)('Payment (Thanh toán VNPay)'),
    (0, common_1.Controller)('payment'),
    __metadata("design:paramtypes", [payment_service_1.PaymentService])
], PaymentController);
//# sourceMappingURL=payment.controller.js.map