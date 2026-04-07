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
var PaymentService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.PaymentService = void 0;
const common_1 = require("@nestjs/common");
const prisma_service_1 = require("../prisma/prisma.service");
const vnpay_service_1 = require("./vnpay.service");
const client_1 = require("@prisma/client");
let PaymentService = PaymentService_1 = class PaymentService {
    prisma;
    vnpayService;
    logger = new common_1.Logger(PaymentService_1.name);
    constructor(prisma, vnpayService) {
        this.prisma = prisma;
        this.vnpayService = vnpayService;
    }
    async createPaymentUrl(bookingId, userId, ipAddr) {
        const booking = await this.prisma.bookingTour.findFirst({
            where: { id: bookingId, userId },
        });
        if (!booking) {
            throw new common_1.NotFoundException('Không tìm thấy đơn đặt tour này!');
        }
        if (booking.status !== client_1.BookingStatus.PENDING) {
            throw new common_1.BadRequestException('Đơn hàng này không ở trạng thái chờ thanh toán!');
        }
        const paymentUrl = this.vnpayService.buildPaymentUrl(bookingId, booking.totalPrice, ipAddr);
        return { message: 'Tạo link thanh toán thành công', paymentUrl };
    }
    async vnpayReturn(query) {
        const result = this.vnpayService.verifyReturnUrl(query);
        const orderIdNum = Number(result.orderId);
        const booking = await this.prisma.bookingTour.findUnique({
            where: { id: orderIdNum },
            include: { user: true },
        });
        if (!booking) {
            throw new common_1.BadRequestException('Đơn hàng không tồn tại trên hệ thống!');
        }
        if (result.isSuccess) {
            if (booking.status === client_1.BookingStatus.CONFIRMED) {
                this.logger.warn(`Đơn hàng #${orderIdNum} đã được thanh toán trước đó. Bỏ qua update.`);
                return {
                    message: 'Giao dịch thành công! Đơn hàng đã được xác nhận (Đã xử lý trước đó).',
                    code: result.responseCode,
                };
            }
            await this.confirmPayment(orderIdNum, booking, result);
            this.logger.log(`[Return URL - Thành công] Booking #${orderIdNum} thanh toán ${booking.totalPrice} VND qua ${result.bankCode}.`);
            return {
                message: 'Giao dịch thành công! Đơn hàng đã được xác nhận.',
                code: result.responseCode,
            };
        }
        this.logger.warn(`[Return URL - Thất bại/Hủy] Booking #${orderIdNum} - Mã lỗi VNPAY: ${result.responseCode}`);
        return {
            message: 'Giao dịch thất bại hoặc bị khách hàng hủy.',
            code: result.responseCode,
        };
    }
    async vnpayIpn(query) {
        try {
            const result = this.vnpayService.verifyReturnUrl(query);
            const orderIdNum = Number(result.orderId);
            const booking = await this.prisma.bookingTour.findUnique({
                where: { id: orderIdNum },
            });
            if (!booking) {
                this.logger.warn(`[IPN - Bất thường] VNPAY gọi webhook cho đơn hàng không tồn tại: #${orderIdNum}`);
                return { RspCode: '01', Message: 'Order not found' };
            }
            if (booking.status !== client_1.BookingStatus.PENDING) {
                return { RspCode: '02', Message: 'Order already confirmed' };
            }
            if (result.isSuccess) {
                await this.confirmPayment(orderIdNum, booking, result);
                this.logger.log(`[IPN - Thành công] Máy chủ VNPAY xác nhận giao dịch #${result.transactionNo} cho đơn #${orderIdNum}.`);
            }
            else {
                this.logger.warn(`[IPN - Thất bại] Máy chủ VNPAY báo giao dịch lỗi cho đơn #${orderIdNum}. Mã lỗi: ${result.responseCode}`);
            }
            return { RspCode: '00', Message: 'Confirm Success' };
        }
        catch (error) {
            const errorMessage = error instanceof Error ? error.message : String(error);
            this.logger.error(`[IPN - CẢNH BÁO HACKER] Chữ ký không hợp lệ! Dữ liệu: ${JSON.stringify(query)} - Chi tiết: ${errorMessage}`);
            return { RspCode: '97', Message: 'Invalid signature' };
        }
    }
    async confirmPayment(orderIdNum, booking, result) {
        const pointsEarned = Math.floor(booking.totalPrice / 100000);
        await this.prisma.$transaction(async (tx) => {
            await tx.bookingTour.update({
                where: { id: orderIdNum },
                data: { status: client_1.BookingStatus.CONFIRMED },
            });
            await tx.payment.upsert({
                where: { transactionNo: result.transactionNo },
                update: {},
                create: {
                    bookingId: orderIdNum,
                    amount: booking.totalPrice,
                    method: 'VNPAY',
                    status: client_1.PaymentStatus.SUCCESS,
                    transactionNo: result.transactionNo,
                    bankCode: result.bankCode,
                    payDate: new Date(),
                },
            });
            if (pointsEarned > 0) {
                const user = await tx.user.findUnique({
                    where: { id: booking.userId },
                    select: { id: true, point: true, membershipTier: true },
                });
                if (user) {
                    const newTotalPoint = user.point + pointsEarned;
                    let newTier = user.membershipTier;
                    const tiers = [
                        { name: 'DIAMOND', min: 5000 },
                        { name: 'GOLD', min: 1000 },
                    ];
                    for (const t of tiers) {
                        if (newTotalPoint >= t.min) {
                            newTier = t.name;
                            break;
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
};
exports.PaymentService = PaymentService;
exports.PaymentService = PaymentService = PaymentService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [prisma_service_1.PrismaService,
        vnpay_service_1.VnpayService])
], PaymentService);
//# sourceMappingURL=payment.service.js.map