import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
import { TourRequestService } from './tour-request.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
export declare class TourRequestController {
    private readonly tourRequestService;
    constructor(tourRequestService: TourRequestService);
    create(req: AuthRequest, dto: CreateTourRequestDto): Promise<{
        id: number;
        destination: string;
        startDate: Date;
        status: import("@prisma/client").$Enums.RequestStatus;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
    }>;
    findMy(req: AuthRequest): Promise<{
        id: number;
        destination: string;
        startDate: Date;
        status: import("@prisma/client").$Enums.RequestStatus;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
    }[]>;
    findAll(req: AuthRequest, status?: string, search?: string): Promise<({
        user: {
            id: number;
            email: string;
            fullName: string | null;
            phone: string | null;
        };
    } & {
        id: number;
        destination: string;
        startDate: Date;
        status: import("@prisma/client").$Enums.RequestStatus;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
    })[]>;
    updateStatus(id: number, dto: UpdateTourRequestStatusDto): Promise<{
        id: number;
        destination: string;
        startDate: Date;
        status: import("@prisma/client").$Enums.RequestStatus;
        userId: number;
        people: number;
        budget: number;
        endDate: Date;
        note: string | null;
    }>;
}
