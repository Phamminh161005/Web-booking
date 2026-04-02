import { IsNotEmpty, IsNumber, IsDateString, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';

export class CreateBookingDto {
  @ApiProperty({ example: 1, description: 'ID của chuyến đi' })
  @IsNotEmpty({ message: 'Vui lòng chọn Tour' })
  @IsNumber()
  tourId!: number;

  @ApiProperty({ example: '2026-04-30', description: 'Ngày dự kiến khởi hành' })
  @IsNotEmpty({ message: 'Vui lòng chọn ngày đi' })
  @IsDateString({}, { message: 'Ngày đi không đúng định dạng (YYYY-MM-DD)' })
  tripDate!: string;

  // Đảm bảo bạn có đoạn này và viết ĐÚNG CHÍNH TẢ chữ "guestCount"
  @ApiProperty({ example: 2, description: 'Số lượng khách' })
  @IsNotEmpty({ message: 'Vui lòng nhập số lượng người' })
  @IsNumber()
  @Min(1, { message: 'Phải có ít nhất 1 người tham gia' })
  guestCount!: number;
}
