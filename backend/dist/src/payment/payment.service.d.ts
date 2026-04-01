import { PrismaService } from 'src/prisma/prisma.service';
export declare class PaymentService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    createPaymentUrl(bookingId: number, ipAddr: string): Promise<{
        message: string;
        paymentUrl: string;
    }>;
    private sortObject;
    vnpayReturn(query: Record<string, string>): Promise<{
        message: string;
        code?: undefined;
    } | {
        message: string;
        code: string;
    }>;
}
