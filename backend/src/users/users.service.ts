/* eslint-disable @typescript-eslint/no-unused-vars */
import {
  Injectable,
  NotFoundException,
  BadRequestException,
} from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  // ---------------------------------------------------------
  // 1. LẤY TẤT CẢ NGƯỜI DÙNG (Dành cho ADMIN)
  // ---------------------------------------------------------
  async findAll() {
    return this.prisma.user.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        email: true,
        fullName: true,
        avatar: true,
        role: true,
        createdAt: true,
        phone: true,
        status: true,
        // Bảo mật: Không bao giờ trả về password ở đây
      },
    });
  }

  // ---------------------------------------------------------
  // 2. LẤY THÔNG TIN HỒ SƠ CÁ NHÂN
  // ---------------------------------------------------------
  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException('Không tìm thấy người dùng!');

    const { password, ...safeUser } = user;
    return safeUser;
  }

  // ---------------------------------------------------------
  // 3. CẬP NHẬT THÔNG TIN CƠ BẢN
  // ---------------------------------------------------------
  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: dto.fullName,
        phone: dto.phone,
      },
    });

    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }

  // ---------------------------------------------------------
  // 4. ĐỔI MẬT KHẨU
  // ---------------------------------------------------------
  async changePassword(userId: number, dto: ChangePasswordDto) {
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng!');

    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác!');
    }

    const hashedNewPassword = await bcrypt.hash(dto.newPassword, 10);

    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    return { message: 'Đổi mật khẩu thành công!' };
  }

  // ---------------------------------------------------------
  // 5. CẬP NHẬT ẢNH ĐẠI DIỆN
  // ---------------------------------------------------------
  async updateAvatar(userId: number, imageUrl: string) {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatar: imageUrl },
    });

    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }
  // ---------------------------------------------------------
  // 6. CẬP NHẬT TRẠNG THÁI NGƯỜI DÙNG (ADMIN)
  // ---------------------------------------------------------

  async updateStatus(userId: number, status: 'ACTIVE' | 'BLOCKED') {
    // 1. Kiểm tra user có tồn tại không
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException('Không tìm thấy người dùng!');
    }

    // 2. Cập nhật trạng thái
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { status },
    });

    // 3. Trả về dữ liệu an toàn
    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }
}
