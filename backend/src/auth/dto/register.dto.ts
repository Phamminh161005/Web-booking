import { IsEmail, IsNotEmpty, MinLength, IsString } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { IsEnum, IsOptional } from 'class-validator';
import { Role } from '@prisma/client';
export class RegisterDto {
  @IsEmail()
  email: string;

  @IsNotEmpty()
  @MinLength(6, { message: 'Mật khẩu phải dài hơn 6 ký tự' })
  password: string;

  @IsNotEmpty()
  fullName: string;

  @ApiProperty({ example: 'Nguyen Van A', description: 'Họ và tên đầy đủ' })
  @IsString()
  phone: string;

  @IsOptional()
  @IsEnum(Role)
  role?: Role;

  @IsOptional()
  company?: string;
}
