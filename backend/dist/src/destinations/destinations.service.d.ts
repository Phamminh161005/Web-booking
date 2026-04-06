import { PrismaService } from '../prisma/prisma.service';
import { CreateDestinationDto } from './dto/create-destination.dto';
import { UpdateDestinationDto } from './dto/update-destination.dto';
export declare class DestinationsService {
    private prisma;
    constructor(prisma: PrismaService);
    create(data: CreateDestinationDto): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    findAll(): import("@prisma/client").Prisma.PrismaPromise<({
        tours: {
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
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    })[]>;
    findOne(id: number): import("@prisma/client").Prisma.Prisma__DestinationClient<({
        tours: {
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
        }[];
    } & {
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }) | null, null, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    update(id: number, data: UpdateDestinationDto): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
    remove(id: number): import("@prisma/client").Prisma.Prisma__DestinationClient<{
        id: number;
        name: string;
        description: string | null;
        image: string | null;
    }, never, import("@prisma/client/runtime/library").DefaultArgs, import("@prisma/client").Prisma.PrismaClientOptions>;
}
