import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsArray,
  IsDateString,
} from 'class-validator';

export class CreateTourDto {
  @IsNotEmpty({ message: 'Tên tour không được để trống' })
  @IsString()
  name: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsNotEmpty({ message: 'Giá tour không được để trống' })
  @IsNumber({}, { message: 'Giá tour phải là số' })
  price: number;

  // 🔥 FIX: dùng destinationId thay vì location
  @IsNotEmpty({ message: 'Destination không được để trống' })
  @IsNumber({}, { message: 'destinationId phải là số' })
  destinationId: number;

  @IsNotEmpty({ message: 'Ngày khởi hành không được để trống' })
  @IsDateString()
  startDate: string;

  @IsOptional()
  @IsNumber()
  slot?: number;

  @IsOptional()
  @IsString()
  duration?: string;

  @IsOptional()
  @IsString()
  image?: string;

  // 🔥 Category
  @IsOptional()
  @IsArray()
  @IsNumber({}, { each: true })
  categoryIds?: number[];

  // 🔥 Multiple images
  @IsOptional()
  @IsArray()
  @IsString({ each: true })
  images?: string[];

  // 🔥 Itinerary
  @IsOptional()
  @IsArray()
  itineraries?: {
    day: number;
    title: string;
    content: string;
  }[];
}
