import { ConfigService } from '@nestjs/config';
export declare class VnpayService {
    private readonly configService;
    constructor(configService: ConfigService);
    buildPaymentUrl(bookingId: number, amount: number, ipAddr: string): string;
    verifyReturnUrl(query: Record<string, string>): {
        isSuccess: boolean;
        orderId: string;
        responseCode: string;
        transactionNo: string;
        bankCode: string;
    };
    private sortObject;
}
