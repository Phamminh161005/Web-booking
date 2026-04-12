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
var MailService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.MailService = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const nodemailer = __importStar(require("nodemailer"));
let MailService = MailService_1 = class MailService {
    config;
    logger = new common_1.Logger(MailService_1.name);
    transporter;
    constructor(config) {
        this.config = config;
        const host = this.config.get('SMTP_HOST');
        if (host) {
            const port = Number(this.config.get('SMTP_PORT') ?? 587);
            const secure = port === 465;
            this.transporter = nodemailer.createTransport({
                host,
                port,
                secure,
                auth: {
                    user: this.config.get('SMTP_USER'),
                    pass: this.config.get('SMTP_PASS'),
                },
            });
        }
        else {
            this.logger.warn('SMTP_HOST chưa cấu hình — email chỉ ghi log, không gửi thật.');
        }
    }
    mailFrom() {
        return this.config.get('MAIL_FROM') ?? 'noreply@booking-tour.local';
    }
    async send(options) {
        if (!this.transporter) {
            this.logger.log(`[email mock] → ${options.to} | ${options.subject}\n${options.text.slice(0, 400)}…`);
            return;
        }
        await this.transporter.sendMail({
            from: this.mailFrom(),
            to: options.to,
            subject: options.subject,
            text: options.text,
            html: options.html,
        });
    }
    async notifyAgentsNewTourRequest(agentEmails, p) {
        const baseUrl = this.config.get('FRONTEND_URL') ?? 'http://localhost:3000';
        const subject = `[Booking Tour] Yêu cầu tour mới #${p.requestId}`;
        const fmt = (d) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(d);
        const lines = [
            `Có yêu cầu tour mới cần xử lý (ai duyệt trước được nhận).`,
            ``,
            `Mã yêu cầu: ${p.requestId}`,
            `Khách: ${p.customerName ?? '—'} (${p.customerEmail})`,
            `Điểm đến / gợi ý: ${p.destination}`,
            `Số người: ${p.people}`,
            `Ngân sách: ${Math.round(p.budget).toLocaleString('vi-VN')}đ`,
            `Từ ${fmt(p.startDate)} đến ${fmt(p.endDate)}`,
            p.note ? `Ghi chú: ${p.note}` : '',
            ``,
            `Đăng nhập khu vực đối tác để duyệt: ${baseUrl}/agent/requesttours`,
        ];
        const text = lines.filter(Boolean).join('\n');
        for (const to of agentEmails) {
            if (!to?.trim())
                continue;
            try {
                await this.send({ to: to.trim(), subject, text });
            }
            catch (e) {
                this.logger.error(`Gửi email agent ${to} thất bại`, e);
            }
        }
    }
    async sendTourRequestApprovedToUser(userEmail, p) {
        const subject = `[Booking Tour] Yêu cầu tour #${p.requestId} đã được xác nhận`;
        const fmt = (d) => new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(d);
        const text = [
            `Xin chào,`,
            ``,
            `Yêu cầu tour của bạn đã được đối tác xác nhận.`,
            ``,
            `Mã yêu cầu: ${p.requestId}`,
            `Điểm đến / nội dung: ${p.destination}`,
            `Số người: ${p.people}`,
            `Ngân sách dự kiến: ${Math.round(p.budget).toLocaleString('vi-VN')}đ`,
            `Thời gian: ${fmt(p.startDate)} — ${fmt(p.endDate)}`,
            p.note ? `Ghi chú của bạn: ${p.note}` : '',
            p.agentName
                ? `Đối tác xử lý: ${p.agentName}`
                : 'Đội ngũ đối tác sẽ liên hệ với bạn qua email hoặc điện thoại đã đăng ký.',
            ``,
            `Trân trọng,`,
            `Booking Tour`,
        ]
            .filter(Boolean)
            .join('\n');
        await this.send({ to: userEmail, subject, text });
    }
};
exports.MailService = MailService;
exports.MailService = MailService = MailService_1 = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService])
], MailService);
//# sourceMappingURL=mail.service.js.map