import { DestinationsService } from './destinations.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';
export declare class DestinationsController {
    private readonly service;
    constructor(service: DestinationsService);
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        tours: {
            id: number;
            createdAt: Date;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            status: import("@prisma/client").$Enums.TourStatus;
            destinationId: number;
            agentId: number;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    })[]>;
    findOne(id: string): import("@prisma/client").Prisma.Prisma__DestinationClient<({
        tours: {
            id: number;
            createdAt: Date;
            name: string;
            description: string | null;
            image: string | null;
            price: number;
            startDate: Date;
            slot: number | null;
            duration: string | null;
            status: import("@prisma/client").$Enums.TourStatus;
            destinationId: number;
            agentId: number;
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    create(data: CreateDestinationDto): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: string, data: UpdateDestinationDto): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: string): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
