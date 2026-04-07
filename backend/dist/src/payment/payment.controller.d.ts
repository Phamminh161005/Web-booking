import { PaymentService } from './payment.service';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { CreatePaymentDto } from './dto/create-payment.dto';
export declare class PaymentController {
    private readonly paymentService;
    constructor(paymentService: PaymentService);
    createPaymentUrl(dto: CreatePaymentDto, req: AuthRequest): Promise<{
        message: string;
        paymentUrl: string;
    }>;
    vnpayReturn(query: Record<string, string>): Promise<{
        message: string;
        code: string;
    }>;
    vnpayIpn(query: Record<string, string>): Promise<{
        RspCode: string;
        Message: string;
    }>;
}
