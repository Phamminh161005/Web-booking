/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-argument */
/* eslint-disable @typescript-eslint/no-unsafe-call */
/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import {
  Controller,
  Get,
  Put,
  Body,
  UseGuards,
  Request,
  Post,
  UseInterceptors,
  UploadedFile,
  BadRequestException,
  Patch,
  Param,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { AuthGuard } from '@nestjs/passport';
import {
  ApiTags,
  ApiOperation,
  ApiBearerAuth,
  ApiConsumes,
  ApiBody,
} from '@nestjs/swagger';
import { FileInterceptor } from '@nestjs/platform-express';
import { diskStorage } from 'multer';
import { extname } from 'path';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';

@ApiTags('Users (Quản lý Hồ sơ Cá nhân)')
@ApiBearerAuth('JWT-auth') // Toàn bộ API đều cần Token
@UseGuards(AuthGuard('jwt')) // Bật bảo vệ: Phải đăng nhập
@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  // ---------------------------------------------------------
  // 1. XEM HỒ SƠ CỦA TÔI
  // ---------------------------------------------------------
  @Get('profile')
  @ApiOperation({ summary: 'Lấy thông tin hồ sơ của tài khoản đang đăng nhập' })
  getProfile(@Request() req: AuthRequest) {
    return this.usersService.getProfile(req.user.id);
  }

  // ---------------------------------------------------------
  // 2. CẬP NHẬT THÔNG TIN CƠ BẢN
  // ---------------------------------------------------------
  @Put('profile')
  @ApiOperation({ summary: 'Cập nhật Họ tên và Số điện thoại' })
  updateProfile(
    @Request() req: AuthRequest,
    @Body() updateProfileDto: UpdateProfileDto,
  ) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  // ---------------------------------------------------------
  // 3. ĐỔI MẬT KHẨU
  // ---------------------------------------------------------
  @Put('password')
  @ApiOperation({ summary: 'Đổi mật khẩu tài khoản' })
  changePassword(
    @Request() req: AuthRequest,
    @Body() changePasswordDto: ChangePasswordDto,
  ) {
    return this.usersService.changePassword(req.user.id, changePasswordDto);
  }

  // ---------------------------------------------------------
  // 4. TẢI ẢNH ĐẠI DIỆN LÊN
  // ---------------------------------------------------------
  @Post('avatar')
  @ApiOperation({ summary: 'Cập nhật ảnh đại diện (Avatar)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    schema: {
      type: 'object',
      properties: {
        file: { type: 'string', format: 'binary' },
      },
    },
  })
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          const ext = extname(file.originalname);
          cb(null, `avatar-${uniqueSuffix}${ext}`); // Thêm chữ avatar- để dễ nhận biết
        },
      }),
    }),
  )
  uploadAvatar(
    @Request() req: AuthRequest,
    @UploadedFile() file: Express.Multer.File,
  ) {
    if (!file) throw new BadRequestException('Vui lòng chọn ảnh đại diện!');

    // Tạo đường link ảnh
    const imageUrl = `http://localhost:3000/uploads/${file.filename}`;

    // Chuyển link ảnh xuống Service để lưu vào DB
    return this.usersService.updateAvatar(req.user.id, imageUrl);
  }
  // ---------------------------------------------------------
  // 5. LẤY TẤT CẢ NGƯỜI DÙNG (Dành cho ADMIN)
  // ---------------------------------------------------------
  @Get() // Đường dẫn sẽ là GET /api/v1/users
  @ApiOperation({ summary: 'Lấy danh sách tất cả người dùng (Admin)' })
  async findAll() {
    return this.usersService.findAll();
  }
  // src/users/users.controller.ts

  @Patch(':id/status')
  @ApiOperation({ summary: 'Cập nhật trạng thái người dùng (Admin)' })
  async updateStatus(
    @Param('id') id: string,
    @Body('status') status: 'ACTIVE' | 'BLOCKED',
  ) {
    return this.usersService.updateStatus(Number(id), status);
  }
}
