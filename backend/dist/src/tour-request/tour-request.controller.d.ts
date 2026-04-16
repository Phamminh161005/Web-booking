import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { TourRequestService } from './tour-request.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
import { AgentRespondTourRequestDto } from './dto/agent-respond-tour-request.dto';
export declare class TourRequestController {
    private readonly tourRequestService;
    constructor(tourRequestService: TourRequestService);
    create(req: AuthRequest, dto: CreateTourRequestDto): Promise<{
        user: {
            id: number;
            email: string;
            fullName: string | null;
        };
    } & {
        id: number;
        status: import("@prisma/client").$Enums.RequestStatus;
        destination: string;
        startDate: Date;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
        approvedAt: Date | null;
        approvedById: number | null;
    }>;
    findMy(req: AuthRequest): Promise<({
        approvedBy: {
            id: number;
            email: string;
            fullName: string | null;
        } | null;
    } & {
        id: number;
        status: import("@prisma/client").$Enums.RequestStatus;
        destination: string;
        startDate: Date;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
        approvedAt: Date | null;
        approvedById: number | null;
    })[]>;
    findAll(req: AuthRequest, status?: string, search?: string): Promise<({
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
        id: number;
        status: import("@prisma/client").$Enums.RequestStatus;
        destination: string;
        startDate: Date;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
        approvedAt: Date | null;
        approvedById: number | null;
    })[]>;
    updateStatus(req: AuthRequest, id: number, dto: UpdateTourRequestStatusDto): Promise<({
        user: {
            email: string;
            fullName: string | null;
        };
        approvedBy: {
            id: number;
            email: string;
            fullName: string | null;
        } | null;
    } & {
        id: number;
        status: import("@prisma/client").$Enums.RequestStatus;
        destination: string;
        startDate: Date;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
        approvedAt: Date | null;
        approvedById: number | null;
    }) | null>;
    agentResponse(req: AuthRequest, id: number, dto: AgentRespondTourRequestDto): Promise<{
        ok: boolean;
        message: string;
    }>;
}
