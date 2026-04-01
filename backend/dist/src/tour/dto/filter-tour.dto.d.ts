import { TourStatus } from '@prisma/client';
export declare class FilterTourDto {
    page?: number;
    itemsPerPage?: number;
    search?: string;
    categoryId?: number;
    destinationId?: number;
    minPrice?: number;
    maxPrice?: number;
    status?: TourStatus;
}
