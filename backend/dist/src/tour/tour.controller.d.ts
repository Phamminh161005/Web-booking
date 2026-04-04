import { TourService } from './tour.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
export declare class TourController {
    private readonly tourService;
    constructor(tourService: TourService);
    findByDestination(id: number): Promise<{
        data: ({
            destination: {
                id: number;
                name: string;
                description: string | null;
                image: string | null;
            };
            bookings: {
                id: number;
                status: import("@prisma/client").$Enums.BookingStatus;
                tourId: number;
                userId: number;
                bookingDate: Date;
                guestCount: number;
                totalPrice: number;
                tripDate: Date;
            }[];
            categories: ({
                category: {
                    id: number;
                    name: string;
                    description: string | null;
                };
            } & {
                id: number;
                tourId: number;
                categoryId: number;
            })[];
            images: {
                id: number;
                tourId: number;
                url: string;
            }[];
        } & {
            id: number;
            name: string;
            description: string | null;
            price: number;
            image: string | null;
            createdAt: Date;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
            status: import("@prisma/client").$Enums.TourStatus;
        })[];
        total: number;
        currentPage: number;
        itemsPerPage: number;
        lastPage: number;
    }>;
    create(req: any, createTourDto: CreateTourDto): Promise<{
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
            tourId: number;
            categoryId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            day: number;
            title: string;
            content: string;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        destinationId: number;
        agentId: number;
        status: import("@prisma/client").$Enums.TourStatus;
    }>;
    findAll(query: FilterTourDto): Promise<{
        data: ({
            destination: {
                id: number;
                name: string;
                description: string | null;
                image: string | null;
            };
            bookings: {
                id: number;
                status: import("@prisma/client").$Enums.BookingStatus;
                tourId: number;
                userId: number;
                bookingDate: Date;
                guestCount: number;
                totalPrice: number;
                tripDate: Date;
            }[];
            categories: ({
                category: {
                    id: number;
                    name: string;
                    description: string | null;
                };
            } & {
                id: number;
                tourId: number;
                categoryId: number;
            })[];
            images: {
                id: number;
                tourId: number;
                url: string;
            }[];
        } & {
            id: number;
            name: string;
            description: string | null;
            price: number;
            image: string | null;
            createdAt: Date;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            destinationId: number;
            agentId: number;
            status: import("@prisma/client").$Enums.TourStatus;
        })[];
        total: number;
        currentPage: number;
        itemsPerPage: number;
        lastPage: number;
    }>;
    findOne(id: number): Promise<{
        destination: {
            id: number;
            name: string;
            description: string | null;
            image: string | null;
        };
        reviews: {
            id: number;
            createdAt: Date;
            tourId: number;
            userId: number;
            rating: number;
            comment: string | null;
        }[];
        categories: ({
            category: {
                id: number;
                name: string;
                description: string | null;
            };
        } & {
            id: number;
            tourId: number;
            categoryId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            day: number;
            title: string;
            content: string;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        destinationId: number;
        agentId: number;
        status: import("@prisma/client").$Enums.TourStatus;
    }>;
    remove(req: any, id: number): Promise<{
        id: number;
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        destinationId: number;
        agentId: number;
        status: import("@prisma/client").$Enums.TourStatus;
    }>;
    update(req: any, id: number, updateTourDto: UpdateTourDto): Promise<{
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
            tourId: number;
            categoryId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            day: number;
            title: string;
            content: string;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        destinationId: number;
        agentId: number;
        status: import("@prisma/client").$Enums.TourStatus;
    }>;
    uploadTour(files: Express.Multer.File[], body: any, req: any): Promise<{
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
            tourId: number;
            categoryId: number;
        })[];
        images: {
            id: number;
            tourId: number;
            url: string;
        }[];
        itineraries: {
            id: number;
            tourId: number;
            day: number;
            title: string;
            content: string;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        price: number;
        image: string | null;
        createdAt: Date;
        startDate: Date;
        slot: number | null;
        duration: string | null;
        destinationId: number;
        agentId: number;
        status: import("@prisma/client").$Enums.TourStatus;
    }>;
}
