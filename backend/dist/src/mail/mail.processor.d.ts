import { WorkerHost } from '@nestjs/bullmq';
import { Job } from 'bullmq';
import { ConfigService } from '@nestjs/config';
export declare class MailProcessor extends WorkerHost {
    private configService;
    private transporter;
    private readonly logger;
    constructor(configService: ConfigService);
    process(job: Job<any, any, string>): Promise<any>;
    private handleTourRequestApprovedForUser;
}
