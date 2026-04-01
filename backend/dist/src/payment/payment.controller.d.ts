import { PaymentService } from './payment.service';
import type { Request } from 'express';
declare class CreatePaymentDto {
    bookingId: number;
}
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    createPaymentUrl(dto: CreatePaymentDto, req: Request): Promise<{
        message: string;
        paymentUrl: string;
    }>;
    vnpayReturn(query: Record<string, string>): Promise<{
        message: string;
        code?: undefined;
    } | {
        message: string;
        code: string;
    }>;
}
export {};
