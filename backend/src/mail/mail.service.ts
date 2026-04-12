/* eslint-disable prettier/prettier */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly transporter?: nodemailer.Transporter;

  constructor(private readonly config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    if (host) {
      const port = Number(this.config.get<string>('SMTP_PORT') ?? 587);
      const secure = port === 465;
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure,
        auth: {
          user: this.config.get<string>('SMTP_USER'),
          pass: this.config.get<string>('SMTP_PASS'),
        },
      });
    } else {
      this.logger.warn(
        'SMTP_HOST chưa cấu hình — email chỉ ghi log, không gửi thật.',
      );
    }
  }

  private mailFrom(): string {
    return this.config.get<string>('MAIL_FROM') ?? 'noreply@booking-tour.local';
  }

  private async send(options: {
    to: string;
    subject: string;
    text: string;
    html?: string;
  }): Promise<void> {
    if (!this.transporter) {
      this.logger.log(
        `[email mock] → ${options.to} | ${options.subject}\n${options.text.slice(0, 400)}…`,
      );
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

  async notifyAgentsNewTourRequest(
    agentEmails: string[],
    p: {
      requestId: number;
      destination: string;
      people: number;
      budget: number;
      startDate: Date;
      endDate: Date;
      note?: string | null;
      customerName?: string | null;
      customerEmail: string;
    },
  ): Promise<void> {
    const baseUrl =
      this.config.get<string>('FRONTEND_URL') ?? 'http://localhost:3000';
    const subject = `[Booking Tour] Yêu cầu tour mới #${p.requestId}`;
    const fmt = (d: Date) =>
      new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(d);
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
      if (!to?.trim()) continue;
      try {
        await this.send({ to: to.trim(), subject, text });
      } catch (e) {
        this.logger.error(`Gửi email agent ${to} thất bại`, e);
      }
    }
  }

  async sendTourRequestApprovedToUser(
    userEmail: string,
    p: {
      requestId: number;
      destination: string;
      people: number;
      budget: number;
      startDate: Date;
      endDate: Date;
      note?: string | null;
      agentName?: string | null;
    },
  ): Promise<void> {
    const subject = `[Booking Tour] Yêu cầu tour #${p.requestId} đã được xác nhận`;
    const fmt = (d: Date) =>
      new Intl.DateTimeFormat('vi-VN', { dateStyle: 'medium' }).format(d);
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
}
