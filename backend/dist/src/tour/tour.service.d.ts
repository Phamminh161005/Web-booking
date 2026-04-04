import { PrismaService } from 'src/prisma/prisma.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
export declare class TourService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(createTourDto: CreateTourDto, user: any): Promise<{
        destination: {
            name: string;
            description: string | null;
            image: string | null;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                description: string | null;
                id: number;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            url: string;
            tourId: number;
        }[];
        itineraries: {
            id: number;
            day: number;
            title: string;
            content: string;
            tourId: number;
        }[];
    } & {
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        status: import("@prisma/client").$Enums.TourStatus;
        id: number;
        destinationId: number;
        agentId: number;
    }>;
    findAll(query: FilterTourDto): Promise<{
        data: ({
            destination: {
                name: string;
                description: string | null;
                image: string | null;
                id: number;
            };
            bookings: {
                status: import("@prisma/client").$Enums.BookingStatus;
                id: number;
                tourId: number;
                userId: number;
                bookingDate: Date;
                guestCount: number;
                totalPrice: number;
                tripDate: Date;
            }[];
            categories: ({
                category: {
                    name: string;
                    description: string | null;
                    id: number;
                };
            } & {
                id: number;
                categoryId: number;
                tourId: number;
            })[];
            images: {
                id: number;
                url: string;
                tourId: number;
            }[];
        } & {
            name: string;
            description: string | null;
            price: number;
            image: string | null;
            createdAt: Date;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            status: import("@prisma/client").$Enums.TourStatus;
            id: number;
            destinationId: number;
            agentId: number;
        })[];
        total: number;
        currentPage: number;
        itemsPerPage: number;
        lastPage: number;
    }>;
    findOne(id: number): Promise<{
        destination: {
            name: string;
            description: string | null;
            image: string | null;
            id: number;
        };
        reviews: {
            createdAt: Date;
            id: number;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        }[];
        categories: ({
            category: {
                name: string;
                description: string | null;
                id: number;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            url: string;
            tourId: number;
        }[];
        itineraries: {
            id: number;
            day: number;
            title: string;
            content: string;
            tourId: number;
        }[];
    } & {
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        status: import("@prisma/client").$Enums.TourStatus;
        id: number;
        destinationId: number;
        agentId: number;
    }>;
    remove(id: number, user: any): Promise<{
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        status: import("@prisma/client").$Enums.TourStatus;
        id: number;
        destinationId: number;
        agentId: number;
    }>;
    update(id: number, updateTourDto: UpdateTourDto, user: any): Promise<{
        destination: {
            name: string;
            description: string | null;
            image: string | null;
            id: number;
        };
        categories: ({
            category: {
                name: string;
                description: string | null;
                id: number;
            };
        } & {
            id: number;
            categoryId: number;
            tourId: number;
        })[];
        images: {
            id: number;
            url: string;
            tourId: number;
        }[];
        itineraries: {
            id: number;
            day: number;
            title: string;
            content: string;
            tourId: number;
        }[];
    } & {
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        status: import("@prisma/client").$Enums.TourStatus;
        id: number;
        destinationId: number;
        agentId: number;
    }>;
}
