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
var MailProcessor_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailProcessor = void 0;
const bullmq_1 = require("@nestjs/bullmq");
const common_1 = require("@nestjs/common");
const nodemailer = __importStar(require("nodemailer"));
const config_1 = require("@nestjs/config");
let MailProcessor = MailProcessor_1 = class MailProcessor extends bullmq_1.WorkerHost {
    configService;
    transporter;
    logger = new common_1.Logger(MailProcessor_1.name);
    constructor(configService) {
        super();
        this.configService = configService;
        this.transporter = nodemailer.createTransport({
            service: 'gmail',
            auth: {
                user: this.configService.get('MAIL_USER'),
                pass: this.configService.get('MAIL_PASS'),
            },
        });
    }
    async process(job) {
        const { email, fullName } = job.data;
        const mailUser = this.configService.get('MAIL_USER');
        try {
            switch (job.name) {
                case 'booking-success':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: `[Xác nhận] Đơn đặt tour #${job.data.bookingId} thành công`,
                        html: `
              <div style="font-family: Arial, sans-serif; padding: 20px;">
                <h3>Chào ${fullName},</h3>
                <p>Bạn đã đặt thành công tour <b>${job.data.tourName}</b>.</p>
                <p>Mã đơn hàng: <b>#${job.data.bookingId}</b></p>
                <p style="color: red;">Vui lòng thanh toán sớm nhé!</p>
              </div>
            `,
                    });
                    break;
                case 'activation-otp':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: 'Mã xác thực tài khoản của bạn',
                        html: `<h3>Mã OTP của bạn là: <b style="color:red">${job.data.otp}</b></h3>`,
                    });
                    break;
                case 'password-changed':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: '[Cảnh báo bảo mật] Mật khẩu của bạn đã được thay đổi',
                        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #eee; border-radius: 8px;">
                  <h2 style="color: #333;">Chào ${fullName},</h2>
                  <p>Chúng tôi gửi email này để xác nhận rằng mật khẩu tài khoản của bạn vừa được thay đổi thành công.</p>
                  <div style="background-color: #fff4e5; padding: 15px; border-left: 5px solid #ffa94d; margin: 20px 0;">
                    <strong>Nếu là bạn:</strong> Bạn có thể bỏ qua email này. <br>
                    <strong>Nếu KHÔNG phải bạn:</strong> Vui lòng liên hệ với Admin của Quest Tour ngay lập tức để khóa tài khoản.
                  </div>
                </div>
              `,
                    });
                    break;
                case 'reset-password':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: 'Yêu cầu đặt lại mật khẩu',
                        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; text-align: center;">
                  <h2 style="color: #333;">Chào ${fullName},</h2>
                  <p>Bạn (hoặc ai đó) vừa yêu cầu đặt lại mật khẩu cho tài khoản này.</p>
                  <p>Vui lòng sử dụng mã xác nhận dưới đây để tiếp tục:</p>
                  <div style="margin: 20px auto; padding: 15px; background-color: #f8f9fa; display: inline-block; border-radius: 5px;">
                    <h1 style="color: #0056b3; margin: 0; letter-spacing: 3px;">${job.data.resetToken}</h1>
                  </div>
                  <p style="color: red; font-style: italic;">Mã này sẽ hết hạn sau 15 phút.</p>
                  <p>Nếu bạn không thực hiện yêu cầu này, hãy phớt lờ email này.</p>
                </div>
              `,
                    });
                    break;
                case 'payment-success':
                    const formattedPrice = new Intl.NumberFormat('vi-VN', {
                        style: 'currency',
                        currency: 'VND',
                    }).format(job.data.totalPrice);
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: `[Biên lai] Thanh toán thành công tour ${job.data.tourName}`,
                        html: `
                <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #4CAF50; border-radius: 8px;">
                  <h2 style="color: #4CAF50; text-align: center;">🎉 Thanh toán thành công! 🎉</h2>
                  <p>Chào <b>${fullName}</b>,</p>
                  <p>Hệ thống Quest Tour đã ghi nhận khoản thanh toán của bạn.</p>
                  
                  <table style="width: 100%; border-collapse: collapse; margin-top: 15px; background-color: #fcfcfc;">
                    <tr style="border-bottom: 1px solid #ddd;">
                      <td style="padding: 12px; font-weight: bold; width: 30%;">Tên Tour:</td>
                      <td style="padding: 12px; text-align: right;">${job.data.tourName}</td>
                    </tr>
                    <tr style="border-bottom: 1px solid #ddd;">
                      <td style="padding: 12px; font-weight: bold;">Tổng thanh toán:</td>
                      <td style="padding: 12px; text-align: right; color: #e53935; font-size: 18px; font-weight: bold;">
                        ${formattedPrice}
                      </td>
                    </tr>
                  </table>
                  <p style="margin-top: 20px;">Cảm ơn bạn đã tin tưởng dịch vụ của chúng tôi. Chúc bạn có những trải nghiệm tuyệt vời!</p>
                </div>
              `,
                    });
                    break;
                case 'departure-reminder':
                    const formattedDate = new Date(job.data.startDate).toLocaleDateString('vi-VN');
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: email,
                        subject: `[Nhắc nhở] Chuyến đi ${job.data.tourName} của bạn sắp khởi hành!`,
                        html: `
              <div style="font-family: Arial, sans-serif; padding: 20px; border: 2px solid #0dcaf0; border-radius: 8px;">
                <h2 style="color: #0dcaf0;">Chuẩn bị hành trang nào ${fullName}! 🎒</h2>
                <p>Chỉ còn chưa đầy 24 giờ nữa là chuyến đi <b>${job.data.tourName}</b> của bạn sẽ chính thức khởi hành.</p>
                <div style="background-color: #f8f9fa; padding: 15px; margin: 15px 0; border-left: 4px solid #0dcaf0;">
                  <p style="margin: 0;"><b>📅 Ngày khởi hành:</b> ${formattedDate}</p>
                </div>
                <p>Bạn hãy kiểm tra lại hành lý, giấy tờ tùy thân cần thiết và có mặt tại điểm hẹn đúng giờ nhé.</p>
                <p>Chúc bạn có một chuyến trải nghiệm thật tuyệt vời cùng Quest Tour!</p>
              </div>
            `,
                    });
                    break;
                case 'notify-agencies-new-request':
                    const targetEmails = job.data.agencyEmails || [];
                    if (targetEmails.length === 0) {
                        this.logger.warn(`[MailWorker] Job cũ bị kẹt hoặc Đại lý không có email, bỏ qua tác vụ này.`);
                        break;
                    }
                    for (const email of targetEmails) {
                        await this.transporter.sendMail({
                            from: `"Quest Tour" <${mailUser}>`,
                            to: email,
                            subject: `🚀 [Cơ hội mới] Khách hàng đang cần thiết kế Tour #${job.data.requestId}!`,
                            html: `
                <div style="font-family: Arial; padding: 20px; border: 2px solid #28a745; border-radius: 8px;">
                  <h2 style="color: #28a745;">Có khách hàng đang chờ bạn!</h2>
                  <p>Hệ thống vừa nhận được một yêu cầu thiết kế tour phù hợp với tuyến điểm kinh doanh của bạn.</p>
                  <p>Hãy đăng nhập vào hệ thống và gửi Báo giá sớm nhất để chốt deal nhé!</p>
                  <p>Mã yêu cầu: <b>#${job.data.requestId}</b></p>
                </div>
              `,
                        });
                    }
                    break;
                case 'notify-user-quote-submitted':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: job.data.email,
                        subject: `🎉 Đại lý ${job.data.agencyName} vừa gửi báo giá cho bạn!`,
                        html: `
              <div style="font-family: Arial; padding: 20px; border: 2px solid #17a2b8; border-radius: 8px;">
                <h2 style="color: #17a2b8;">Yêu cầu #${job.data.requestId} có cập nhật mới</h2>
                <p>Đại lý <b>${job.data.agencyName}</b> vừa nộp báo giá với mức phí đề xuất là: <b>${job.data.price.toLocaleString()} VND</b>.</p>
                ${job.data.itinerary
                            ? `<p><b>Gợi ý lịch trình:</b><br/>${job.data.itinerary}</p>`
                            : ''}
                <p>Hãy truy cập vào Quest Tour để xem chi tiết lịch trình và so sánh với các đại lý khác nhé!</p>
              </div>
            `,
                    });
                    break;
                case 'notify-user-quote-rejected':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: job.data.email,
                        subject: `ℹ️ Cập nhật yêu cầu #${job.data.requestId} từ đại lý ${job.data.agencyName}`,
                        html: `
              <div style="font-family: Arial; padding: 20px; border: 1px solid #ddd; border-radius: 8px;">
                <h2 style="color: #6c757d;">Đại lý đã phản hồi yêu cầu của bạn</h2>
                <p>Đại lý <b>${job.data.agencyName}</b> hiện chưa thể nhận yêu cầu thiết kế tour #${job.data.requestId} (${job.data.destination}).</p>
                ${job.data.reason
                            ? `<p><b>Lý do:</b> ${job.data.reason}</p>`
                            : ''}
                <p>Đừng lo, bạn vẫn có thể chờ báo giá từ các đại lý khác phù hợp.</p>
              </div>
            `,
                    });
                    break;
                case 'send-payment-reminder':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: job.data.email,
                        subject: `⏳ [Quan trọng] Vui lòng thanh toán cho Booking #${job.data.bookingId}`,
                        html: `
              <div style="font-family: Arial; padding: 20px; border: 2px solid #ffc107; border-radius: 8px;">
                <h2 style="color: #ffc107;">Chốt báo giá thành công!</h2>
                <p>Cảm ơn bạn đã lựa chọn dịch vụ. Để hoàn tất đặt chỗ, vui lòng thanh toán hóa đơn.</p>
                <p style="background-color: #f8f9fa; padding: 15px;">Mã Booking: <b>#${job.data.bookingId}</b><br>Tổng tiền: <b>${job.data.amount.toLocaleString()} VND</b></p>
                <p><i>Lưu ý: Hóa đơn sẽ tự động hủy nếu không được thanh toán trong vòng 15 phút.</i></p>
              </div>
            `,
                    });
                    break;
                case 'notify-agency-quote-won':
                    await this.transporter.sendMail({
                        from: `"Quest Tour" <${mailUser}>`,
                        to: job.data.email,
                        subject: `🏆 Chúc mừng! Khách hàng đã chọn báo giá #${job.data.quoteId} của bạn!`,
                        html: `
              <div style="font-family: Arial; padding: 20px; border: 2px solid #007bff; border-radius: 8px;">
                <h2 style="color: #007bff;">Bạn đã trúng thầu!</h2>
                <p>Khách hàng đã đồng ý với mức giá và lịch trình trong Báo giá <b>#${job.data.quoteId}</b> của bạn.</p>
                <p>Khách hàng đang tiến hành thanh toán. Chúng tôi sẽ thông báo ngay khi nhận được tiền để bạn bắt đầu triển khai dịch vụ.</p>
              </div>
            `,
                    });
                    break;
                case 'tour-request-approved-user':
                    await this.handleTourRequestApprovedForUser(job);
                    break;
            }
            this.logger.log(`[Queue Worker] Đã gửi mail (${job.name}) thành công tới: ${email}`);
        }
        catch (error) {
            this.logger.error(`[Queue Worker] Lỗi gửi mail (${job.name}) tới ${email}: ${error.message}`);
            throw error;
        }
    }
    async handleTourRequestApprovedForUser(job) {
        const { email } = job.data;
        const mailUser = this.configService.get('MAIL_USER');
        await this.transporter.sendMail({
            from: `"Quest Tour" <${mailUser}>`,
            to: email,
            subject: `✅ Yêu cầu thiết kế tour #${job.data.requestId} đã được duyệt`,
            html: `
        <div style="font-family: Arial, sans-serif; padding: 20px; border: 1px solid #e5e5e5; border-radius: 8px;">
          <h2 style="color: #28a745;">Chào ${job.data.customerName ?? 'bạn'},</h2>
          <p>Yêu cầu thiết kế tour của bạn đã được <b>Admin Quest Tour</b> duyệt và chuyển tới các đại lý phù hợp để lên báo giá.</p>
          <p><b>Thông tin yêu cầu:</b></p>
          <ul>
            <li>Điểm đến: <b>${job.data.destination}</b></li>
            <li>Số người: <b>${job.data.people}</b></li>
            <li>Ngân sách dự kiến: <b>${job.data.budget.toLocaleString()} VND</b></li>
            <li>Thời gian: <b>${new Date(job.data.startDate).toLocaleDateString('vi-VN')} - ${new Date(job.data.endDate).toLocaleDateString('vi-VN')}</b></li>
          </ul>
          ${job.data.agentName
                ? `<p>Yêu cầu của bạn đang được phụ trách bởi: <b>${job.data.agentName}</b>.</p>`
                : ''}
          <p>Chúng tôi sẽ gửi email thông báo ngay khi có báo giá từ các đại lý.</p>
        </div>
      `,
        });
    }
};
exports.MailProcessor = MailProcessor;
exports.MailProcessor = MailProcessor = MailProcessor_1 = __decorate([
    (0, bullmq_1.Processor)('mail-queue'),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MailProcessor);
//# sourceMappingURL=mail.processor.js.map