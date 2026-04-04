import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourRequestDto } from './dto/create-tour-request.dto';
import { UpdateTourRequestStatusDto } from './dto/update-tour-request-status.dto';
export declare class TourRequestService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateTourRequestDto): Promise<{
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
    findMyRequests(userId: number): Promise<{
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
    findAll(status?: string, search?: string): Promise<({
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
    findAllForRole(userRole: string, userId: number, status?: string, search?: string): Promise<({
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
