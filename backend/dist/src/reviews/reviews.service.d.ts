import { CreateReviewDto } from './dto/create-review.dto';
import { PrismaService } from 'src/prisma/prisma.service';
export declare class ReviewsService {
    private readonly prisma;
    constructor(prisma: PrismaService);
    create(userId: number, dto: CreateReviewDto): Promise<{
        user: {
            fullName: string | null;
            avatar: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        tourId: number;
        userId: number;
        rating: number;
        comment: string | null;
    }>;
    findAllByTour(tourId: number): Promise<({
        user: {
            fullName: string | null;
            avatar: string | null;
        };
    } & {
        id: number;
        createdAt: Date;
        tourId: number;
        userId: number;
        rating: number;
        comment: string | null;
    })[]>;
}
