import { IsOptional, IsString, IsNumber, Min, IsEnum } from 'class-validator';
import { Type } from 'class-transformer';
import { TourStatus } from '@prisma/client';

export class FilterTourDto {
  // Pagination
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  page?: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  @Min(1)
  itemsPerPage?: number = 10;

  // Search theo tên tour
  @IsOptional()
  @IsString()
  search?: string;

  // Filter theo category
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  categoryId?: number;

  // 🔥 NEW: filter theo destination
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  destinationId?: number;

  // 🔥 NEW: filter theo giá
  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  minPrice?: number;

  @IsOptional()
  @Type(() => Number)
  @IsNumber()
  maxPrice?: number;

  // 🔥 NEW: filter theo trạng thái tour
  @IsOptional()
  @IsEnum(TourStatus)
  status?: TourStatus;
}
