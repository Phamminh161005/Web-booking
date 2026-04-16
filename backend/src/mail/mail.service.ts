/* eslint-disable @typescript-eslint/no-unused-vars */
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { InjectQueue } from '@nestjs/bullmq';
import { Queue } from 'bullmq';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);

  constructor(
    // 👉 [THÊM]: Bơm cái hàng đợi 'mail-queue' vào đây
    @InjectQueue('mail-queue') private readonly mailQueue: Queue,
  ) {}

  // Nếu lỗi thì thử lại 3 lần, mỗi lần cách nhau 5 giây (exponential backoff)
  private readonly jobOptions = {
    attempts: 3,
    backoff: { type: 'exponential', delay: 5000 },
  };

  async sendBookingSuccess(
    email: string,
    fullName: string,
    tourName: string,
    bookingId: number,
  ) {
    await this.mailQueue.add(
      'booking-success', // Tên nhiệm vụ
      { email, fullName, tourName, bookingId }, // Dữ liệu ném vào hàng đợi
      this.jobOptions,
    );
  }

  async sendActivationOtp(email: string, fullName: string, otp: string) {
    await this.mailQueue.add(
      'activation-otp',
      { email, fullName, otp },
      this.jobOptions,
    );
  }

  async sendPasswordChanged(email: string, fullName: string) {
    await this.mailQueue.add(
      'password-changed',
      { email, fullName },
      this.jobOptions,
    );
  }

  async sendResetPassword(email: string, fullName: string, resetToken: string) {
    await this.mailQueue.add(
      'reset-password',
      { email, fullName, resetToken },
      this.jobOptions,
    );
  }

  async sendPaymentSuccess(
    email: string,
    fullName: string,
    tourName: string,
    totalPrice: number,
  ) {
    await this.mailQueue.add(
      'payment-success',
      { email, fullName, tourName, totalPrice },
      this.jobOptions,
    );
  }

  async sendDepartureReminder(
    email: string,
    fullName: string,
    tourName: string,
    startDate: Date,
  ) {
    await this.mailQueue.add(
      'departure-reminder',
      { email, fullName, tourName, startDate },
      this.jobOptions,
    );
  }

  /**
   * Gửi mail thông báo cho một nhóm đại lý khi có yêu cầu thiết kế tour mới.
   */
  async notifyAgentsNewTourRequest(
    agencyEmails: string[],
    payload: {
      requestId: number;
      destination: string;
      people: number;
      budget: number;
      startDate: Date;
      endDate: Date;
      note?: string | null;
      customerName?: string | null;
      customerEmail?: string | null;
    },
  ) {
    if (!agencyEmails.length) {
      this.logger.warn(
        '[MailService] Không có đại lý nào để gửi email thông báo yêu cầu tour mới.',
      );
      return;
    }

    await this.mailQueue.add(
      'notify-agencies-new-request',
      {
        agencyEmails,
        ...payload,
      },
      this.jobOptions,
    );
  }

  /**
   * Gửi mail xác nhận cho khách khi yêu cầu tour được admin duyệt
   * và phân bổ cho các đại lý.
   */
  async sendTourRequestApprovedToUser(
    email: string,
    payload: {
      requestId: number;
      destination: string;
      people: number;
      budget: number;
      startDate: Date;
      endDate: Date;
      note?: string | null;
      agentName?: string | null;
    },
  ) {
    await this.mailQueue.add(
      'tour-request-approved-user',
      {
        email,
        ...payload,
      },
      this.jobOptions,
    );
  }

  async notifyUserQuoteSubmitted(
    email: string,
    payload: {
      requestId: number;
      agencyName: string;
      price: number;
      itinerary?: string | null;
      destination: string;
      startDate: Date;
      endDate: Date;
    },
  ) {
    await this.mailQueue.add(
      'notify-user-quote-submitted',
      {
        email,
        ...payload,
      },
      this.jobOptions,
    );
  }

  async notifyUserQuoteRejected(
    email: string,
    payload: {
      requestId: number;
      agencyName: string;
      destination: string;
      reason?: string | null;
    },
  ) {
    await this.mailQueue.add(
      'notify-user-quote-rejected',
      {
        email,
        ...payload,
      },
      this.jobOptions,
    );
  }
}
