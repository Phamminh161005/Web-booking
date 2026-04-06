import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
export declare class TourService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createTourDto: CreateTourDto, user: any): Promise<{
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
            title: string;
            content: string;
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
    findAll(query: FilterTourDto): Promise<{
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
        reviews: {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        }[];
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
            title: string;
            content: string;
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
    remove(id: number, user: any): Promise<{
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
    update(id: number, updateTourDto: UpdateTourDto, user: any): Promise<{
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
            title: string;
            content: string;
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
}
