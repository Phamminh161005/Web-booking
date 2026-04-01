import { ReviewsService } from './reviews.service';
import { CreateReviewDto } from './dto/create-review.dto';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
export declare class ReviewsController {
    private readonly reviewsService;
    constructor(reviewsService: ReviewsService);
    create(req: AuthRequest, createReviewDto: CreateReviewDto): Promise<{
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
