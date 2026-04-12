import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
type AuthUser = {
    id: number;
    role: 'ADMIN' | 'AGENT' | 'USER';
};
export declare class TourService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    private normalizeCategoryIds;
    private normalizeItineraries;
    private assertStartDateRules;
    create(createTourDto: CreateTourDto, user: AuthUser): Promise<{
        reviews: ({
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
        } & {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        })[];
        destination: {
            id: number;
            name: string;
            description: string | null;
            image: string | null;
        };
        categories: ({
            category: {
                id: number;
                name: string;
                description: string | null;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            content: string;
            title: string;
            day: number;
        }[];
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
    }>;
    createWithImages(body: CreateTourDto, imageUrls: string[], user: AuthUser): Promise<{
        reviews: ({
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
        } & {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        })[];
        destination: {
            id: number;
            name: string;
            description: string | null;
            image: string | null;
        };
        categories: ({
            category: {
                id: number;
                name: string;
                description: string | null;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            content: string;
            title: string;
            day: number;
        }[];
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
    }>;
    findAll(query: FilterTourDto, restrictToAgentId?: number): Promise<{
        data: ({
            bookings: {
                id: number;
                status: import("@prisma/client").$Enums.BookingStatus;
                bookingDate: Date;
                guestCount: number;
                totalPrice: number;
                tripDate: Date;
                tourId: number;
                userId: number;
            }[];
            destination: {
                id: number;
                name: string;
                description: string | null;
                image: string | null;
            };
            agent: {
                id: number;
                email: string;
                fullName: string | null;
            };
            categories: ({
                category: {
                    id: number;
                    name: string;
                    description: string | null;
                };
            } & {
                id: number;
                categoryId: number;
                tourId: number;
            })[];
            images: {
                id: number;
                tourId: number;
                url: string;
            }[];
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
        total: number;
        currentPage: number;
        itemsPerPage: number;
        lastPage: number;
    }>;
    findOne(id: number): Promise<{
        bookings: {
            id: number;
            status: import("@prisma/client").$Enums.BookingStatus;
            bookingDate: Date;
            guestCount: number;
            totalPrice: number;
            tripDate: Date;
            tourId: number;
            userId: number;
        }[];
        reviews: ({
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
        } & {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        })[];
        destination: {
            id: number;
            name: string;
            description: string | null;
            image: string | null;
        };
        agent: {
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
        categories: ({
            category: {
                id: number;
                name: string;
                description: string | null;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            content: string;
            title: string;
            day: number;
        }[];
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
    }>;
    remove(id: number, user: AuthUser): Promise<{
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
    }>;
    update(id: number, dto: any, user: AuthUser): Promise<{
        bookings: {
            id: number;
            status: import("@prisma/client").$Enums.BookingStatus;
            bookingDate: Date;
            guestCount: number;
            totalPrice: number;
            tripDate: Date;
            tourId: number;
            userId: number;
        }[];
        reviews: ({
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
        } & {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        })[];
        destination: {
            id: number;
            name: string;
            description: string | null;
            image: string | null;
        };
        categories: ({
            category: {
                id: number;
                name: string;
                description: string | null;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            content: string;
            title: string;
            day: number;
        }[];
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
    }>;
    private buildCategories;
    private buildImages;
    private buildItineraries;
    private defaultInclude;
    private defaultIncludeList;
}
export {};
