import { BookingService } from './booking.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
export declare class BookingController {
    private readonly bookingService;
    constructor(bookingService: BookingService);
    create(req: AuthRequest, dto: CreateBookingDto): Promise<{
        user: {
            id: number;
            email: string;
            password: string;
            fullName: string | null;
            avatar: string | null;
            createdAt: Date;
            role: import("@prisma/client").$Enums.Role;
            address: string | null;
            membershipTier: string | null;
            phone: string | null;
            point: number;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.UserStatus;
        };
        tour: {
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.TourStatus;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
        };
    } & {
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
    findMyBookings(req: AuthRequest): Promise<({
        tour: {
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.TourStatus;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
        };
    } & {
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    })[]>;
    findAllForStaff(req: AuthRequest, status?: string): Promise<({
        user: {
            id: number;
            email: string;
            password: string;
            fullName: string | null;
            avatar: string | null;
            createdAt: Date;
            role: import("@prisma/client").$Enums.Role;
            address: string | null;
            membershipTier: string | null;
            phone: string | null;
            point: number;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.UserStatus;
        };
        tour: {
            destination: {
                id: number;
                name: string;
                description: string | null;
                image: string | null;
            };
        } & {
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.TourStatus;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
        };
    } & {
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    })[]>;
    updateStatus(req: AuthRequest, id: number, body: {
        status: string;
    }): Promise<{
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
    findOne(req: AuthRequest, id: number): Promise<{
        user: {
            id: number;
            email: string;
            password: string;
            fullName: string | null;
            avatar: string | null;
            createdAt: Date;
            role: import("@prisma/client").$Enums.Role;
            address: string | null;
            membershipTier: string | null;
            phone: string | null;
            point: number;
            updatedAt: Date;
            status: import("@prisma/client").$Enums.UserStatus;
        };
        tour: {
            id: number;
            createdAt: Date;
            status: import("@prisma/client").$Enums.TourStatus;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
        };
    } & {
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
    update(req: AuthRequest, id: number, dto: UpdateBookingDto): Promise<{
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
    remove(req: AuthRequest, id: number): Promise<{
        message: string;
    }>;
}
