import { TourService } from './tour.service';
import { CreateTourDto } from './dto/create-tour.dto';
import { UpdateTourDto } from './dto/update-tour.dto';
import { FilterTourDto } from './dto/filter-tour.dto';
export declare class TourController {
    private readonly tourService;
    constructor(tourService: TourService);
    findByDestination(id: number): Promise<{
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
    create(req: any, createTourDto: CreateTourDto): Promise<{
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
    findMine(req: any, query: FilterTourDto): Promise<{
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
    remove(req: any, id: number): Promise<{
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
    update(req: any, id: number, updateTourDto: UpdateTourDto): Promise<{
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
    uploadTour(files: Express.Multer.File[], body: CreateTourDto, req: any): Promise<{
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
}
