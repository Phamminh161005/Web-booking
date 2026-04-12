import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  IsDateString,
  ValidateNested,
  Min,
  IsUrl,
  ArrayNotEmpty,
} from 'class-validator';
import { Type } from 'class-transformer';
import {
  ValidatorConstraint,
  ValidatorConstraintInterface,
  ValidationArguments,
  Validate,
} from 'class-validator';

// =====================================================
// CUSTOM VALIDATOR: không quá khứ; tối thiểu +30 ngày
// =====================================================
@ValidatorConstraint({ name: 'isStartDateValid', async: false })
class IsStartDateValid implements ValidatorConstraintInterface {
  validate(dateStr: string, args: ValidationArguments) {
    if (!dateStr) return false;

    const inputDate = new Date(dateStr);
    if (Number.isNaN(inputDate.getTime())) return false;

    const today = new Date();
    today.setHours(0, 0, 0, 0);
    inputDate.setHours(0, 0, 0, 0);

    if (inputDate < today) return false;

    const minDate = new Date(today);
    minDate.setDate(today.getDate() + 30);

    return inputDate >= minDate;
  }

  defaultMessage(args: ValidationArguments) {
    return 'Ngày khởi hành không được trong quá khứ và phải cách hôm nay ít nhất 30 ngày';
  }
}

// =====================================================
// 🔥 ITINERARY DTO (nested validate)
// =====================================================
export class ItineraryDto {
  @Type(() => Number)
  @IsNumber({}, { message: 'Day phải là số' })
  @Min(1, { message: 'Day phải >= 1' })
  day: number;

  @IsNotEmpty({ message: 'Title không được trống' })
  @IsString()
  title: string;

  @IsNotEmpty({ message: 'Content không được trống' })
  @IsString()
  content: string;
}

// =====================================================
// 🚀 MAIN DTO
// =====================================================
export class CreateTourDto {
  @IsNotEmpty({ message: 'Tên tour không được để trống' })
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Giá tour phải là số' })
  @Min(0, { message: 'Giá phải >= 0' })
  price: number;

  @Type(() => Number)
  @IsNumber({}, { message: 'destinationId phải là số' })
  destinationId: number;

  @IsDateString({}, { message: 'Ngày không đúng format ISO' })
  @Validate(IsStartDateValid)
  startDate: string;

  @Type(() => Number)
  @IsNumber({}, { message: 'Slot phải là số' })
  @Min(1, { message: 'Slot phải > 0' })
  @IsOptional()
  slot?: number;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  image?: string;

  // =====================================================
  // CATEGORY
  // =====================================================
  @IsOptional()
  @IsArray()
  @Type(() => Number)
  @IsNumber({}, { each: true, message: 'Category phải là số' })
  categoryIds?: number[];

  // =====================================================
  // IMAGES
  // =====================================================
  @IsOptional()
  @IsArray()
  @IsUrl({}, { each: true, message: 'Image phải là URL hợp lệ' })
  images?: string[];

  // =====================================================
  // ITINERARIES
  // =====================================================
  @IsOptional()
  @IsArray()
  @ValidateNested({ each: true })
  @Type(() => ItineraryDto)
  itineraries?: ItineraryDto[];
}
