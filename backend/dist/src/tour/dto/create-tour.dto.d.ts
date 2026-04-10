export declare class ItineraryDto {
    day: number;
    title: string;
    content: string;
}
export declare class CreateTourDto {
    name: string;
    description?: string;
    price: number;
    destinationId: number;
    startDate: string;
    slot?: number;
    duration?: string;
    image?: string;
    categoryIds?: number[];
    images?: string[];
    itineraries?: ItineraryDto[];
}
