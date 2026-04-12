import { ConfigService } from '@nestjs/config';
export declare class MailService {
    private readonly config;
    private readonly logger;
    private readonly transporter?;
    constructor(config: ConfigService);
    private mailFrom;
    private send;
    notifyAgentsNewTourRequest(agentEmails: string[], p: {
        requestId: number;
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note?: string | null;
        customerName?: string | null;
        customerEmail: string;
    }): Promise<void>;
    sendTourRequestApprovedToUser(userEmail: string, p: {
        requestId: number;
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note?: string | null;
        agentName?: string | null;
    }): Promise<void>;
}
