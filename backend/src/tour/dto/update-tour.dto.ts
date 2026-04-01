import { PartialType } from '@nestjs/mapped-types';
import { CreateTourDto } from './create-tour.dto';

// Hàm PartialType này rất diệu kỳ: Nó sẽ copy lại toàn bộ luật kiểm tra của CreateTourDto,
// nhưng tự động biến TẤT CẢ các trường thành @IsOptional() (Có cũng được, không có cũng được).
export class UpdateTourDto extends PartialType(CreateTourDto) {}
