import { PrismaService } from 'src/prisma/prisma.service';
import { VnpayService } from './vnpay.service';
export declare class PaymentService {
    private readonly prisma;
    private readonly vnpayService;
    private readonly logger;
    constructor(prisma: PrismaService, vnpayService: VnpayService);
    createPaymentUrl(bookingId: number, userId: number, ipAddr: string): Promise<{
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
    private confirmPayment;
}
