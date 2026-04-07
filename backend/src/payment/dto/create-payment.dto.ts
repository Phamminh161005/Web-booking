import { ApiProperty } from '@nestjs/swagger';
import { IsInt, IsPositive, IsNotEmpty } from 'class-validator';

export class CreatePaymentDto {
  @ApiProperty({
    example: 1,
    description: 'ID của Đơn đặt tour cần thanh toán',
  })
  // 👉 [NÂNG CẤP 1]: Thiết lập tường lửa kiểm tra dữ liệu nghiêm ngặt
  @IsNotEmpty({ message: 'Vui lòng cung cấp bookingId' })
  @IsInt({ message: 'bookingId phải là một số nguyên' })
  @IsPositive({ message: 'bookingId phải là số dương lớn hơn 0' })
  bookingId: number | undefined;
}
