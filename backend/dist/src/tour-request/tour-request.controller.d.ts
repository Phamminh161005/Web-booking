import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { TourRequestService } from './tour-request.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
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
    findMy(req: AuthRequest): Promise<({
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
    updateStatus(req: AuthRequest, id: number, dto: UpdateTourRequestStatusDto): Promise<({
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
