import { PrismaService } from 'src/prisma/prisma.service';
import { CreateBookingDto } from './dto/create-booking.dto';
import { UpdateBookingDto } from './dto/update-booking.dto';
import { BookingStatus, Role } from '@prisma/client';
export declare class BookingService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateBookingDto): Promise<{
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
    findAll(userId: number): Promise<({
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
    findOne(id: number, userId: number, role: Role): Promise<{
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
    update(id: number, userId: number, role: Role, dto: UpdateBookingDto): Promise<{
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
    remove(id: number, userId: number, role: Role): Promise<{
        message: string;
    }>;
    findAllForStaff(userId: number, role: Role, query?: {
        status?: string;
    }): Promise<({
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
    updateStatus(id: number, status: BookingStatus, userId: number, role: Role): Promise<{
        id: number;
        status: import("@prisma/client").$Enums.BookingStatus;
        bookingDate: Date;
        guestCount: number;
        totalPrice: number;
        tripDate: Date;
        tourId: number;
        userId: number;
    }>;
}
