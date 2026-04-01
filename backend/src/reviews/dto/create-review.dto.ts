import {
  IsInt,
  IsString,
  IsOptional,
  Min,
  Max,
  IsNotEmpty,
} from 'class-validator';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CreateReviewDto {
  @ApiProperty({ example: 1, description: 'ID của Tour cần đánh giá' })
  @IsNotEmpty()
  @IsInt()
  tourId: number;

  @ApiProperty({ example: 5, description: 'Điểm đánh giá (1 đến 5 sao)' })
  @IsNotEmpty()
  @IsInt()
  @Min(1, { message: 'Điểm đánh giá thấp nhất là 1 sao' })
  @Max(5, { message: 'Điểm đánh giá cao nhất là 5 sao' })
  rating: number;

  @ApiPropertyOptional({
    example: 'Tour rất tuyệt vời, hướng dẫn viên nhiệt tình!',
    description: 'Nội dung bình luận',
  })
  @IsOptional()
  @IsString()
  comment?: string;
}
