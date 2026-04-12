import { PrismaService } from 'src/prisma/prisma.service';
import { MailService } from 'src/mail/mail.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
export declare class TourRequestService {
    private readonly prisma;
    private readonly mailService;
    private readonly logger;
    constructor(prisma: PrismaService, mailService: MailService);
    create(userId: number, dto: CreateTourRequestDto): Promise<{
        user: {
            id: number;
            email: string;
            fullName: string | null;
        };
    } & {
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note: string | null;
        status: import("@prisma/client").$Enums.RequestStatus;
        approvedAt: Date | null;
        id: number;
        userId: number;
        approvedById: number | null;
    }>;
    findMyRequests(userId: number): Promise<({
        approvedBy: {
            id: number;
            email: string;
            fullName: string | null;
        } | null;
    } & {
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note: string | null;
        status: import("@prisma/client").$Enums.RequestStatus;
        approvedAt: Date | null;
        id: number;
        userId: number;
        approvedById: number | null;
    })[]>;
    findAll(status?: string, search?: string): Promise<({
        user: {
            id: number;
            email: string;
            fullName: string | null;
            phone: string | null;
        };
        approvedBy: {
            id: number;
            email: string;
            fullName: string | null;
        } | null;
    } & {
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note: string | null;
        status: import("@prisma/client").$Enums.RequestStatus;
        approvedAt: Date | null;
        id: number;
        userId: number;
        approvedById: number | null;
    })[]>;
    findAllForRole(userRole: string, userId: number, status?: string, search?: string): Promise<({
        user: {
            id: number;
            email: string;
            fullName: string | null;
            phone: string | null;
        };
        approvedBy: {
            id: number;
            email: string;
            fullName: string | null;
        } | null;
    } & {
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note: string | null;
        status: import("@prisma/client").$Enums.RequestStatus;
        approvedAt: Date | null;
        id: number;
        userId: number;
        approvedById: number | null;
    })[]>;
    updateStatus(id: number, dto: UpdateTourRequestStatusDto, actor?: {
        id: number;
        role: string;
    }): Promise<({
        user: {
            email: string;
            fullName: string | null;
        };
        approvedBy: {
            email: string;
            fullName: string | null;
        } | null;
    } & {
        destination: string;
        people: number;
        budget: number;
        startDate: Date;
        endDate: Date;
        note: string | null;
        status: import("@prisma/client").$Enums.RequestStatus;
        approvedAt: Date | null;
        id: number;
        userId: number;
        approvedById: number | null;
    }) | null>;
}
