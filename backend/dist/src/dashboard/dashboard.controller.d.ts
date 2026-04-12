import { DashboardService } from './dashboard.service';
export declare class DashboardController {
    private readonly dashboardService;
    constructor(dashboardService: DashboardService);
    getOverview(): Promise<{
        totalUsers: number;
        totalAgents: number;
        totalTours: number;
        totalBookings: number;
        totalRevenue: number;
        recentBookings: ({
            user: {
                email: string;
                fullName: string | null;
            };
            tour: {
                name: string;
                price: number;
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
        })[];
        recentTours: ({
            destination: {
                id: number;
                name: string;
                description: string | null;
                image: string | null;
            };
            agent: {
                fullName: string | null;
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
        })[];
        bookingStatusCounts: (import("@prisma/client").Prisma.PickEnumerable<import("@prisma/client").Prisma.BookingTourGroupByOutputType, "status"[]> & {
            _count: {
                _all: number;
            };
        })[];
        monthlyRevenue: {
            month: string;
            revenue: number;
        }[];
        topDestinations: {
            name: string;
            bookings: number;
        }[];
    }>;
    getAgentDashboard(req: any): Promise<{
        totalTours: number;
        activeTours: number;
        totalBookings: number;
        pendingBookings: number;
        confirmedBookings: number;
        cancelledBookings: number;
        totalRevenue: number;
        recentBookings: ({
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
        })[];
    }>;
}
