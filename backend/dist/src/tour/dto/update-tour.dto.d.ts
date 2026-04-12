import { TourStatus } from '@prisma/client';
import { CreateTourDto } from './create-tour.dto';
declare const UpdateTourDto_base: import("@nestjs/mapped-types").MappedType<Partial<CreateTourDto>>;
export declare class UpdateTourDto extends UpdateTourDto_base {
    status?: TourStatus;
}
export {};
