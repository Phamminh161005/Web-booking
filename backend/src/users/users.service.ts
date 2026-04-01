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
  // 1. LẤY THÔNG TIN HỒ SƠ (Loại bỏ mật khẩu trước khi trả về)
  // ---------------------------------------------------------
  async getProfile(userId: number) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) throw new NotFoundException('Không tìm thấy người dùng!');

    // Kỹ thuật gỡ bỏ trường password để không bị lộ ra ngoài
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = user;
    return safeUser;
  }

  // ---------------------------------------------------------
  // 2. CẬP NHẬT THÔNG TIN CƠ BẢN (Tên, Số điện thoại)
  // ---------------------------------------------------------
  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: {
        fullName: dto.fullName,
        phone: dto.phone,
      },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }

  // ---------------------------------------------------------
  // 3. ĐỔI MẬT KHẨU (Có xác thực mật khẩu cũ)
  // ---------------------------------------------------------
  async changePassword(userId: number, dto: ChangePasswordDto) {
    // 1. Lấy thông tin user từ kho
    const user = await this.prisma.user.findUnique({ where: { id: userId } });
    if (!user) throw new NotFoundException('Không tìm thấy người dùng!');

    // 2. Kiểm tra mật khẩu cũ khách nhập có khớp với Database không
    const isMatch = await bcrypt.compare(dto.oldPassword, user.password);
    if (!isMatch) {
      throw new BadRequestException('Mật khẩu hiện tại không chính xác!');
    }

    // 3. Nếu đúng, tiến hành "băm" mật khẩu mới
    const hashedNewPassword = await bcrypt.hash(dto.newPassword, 10);

    // 4. Lưu mật khẩu mới vào kho
    await this.prisma.user.update({
      where: { id: userId },
      data: { password: hashedNewPassword },
    });

    return { message: 'Đổi mật khẩu thành công!' };
  }

  // ---------------------------------------------------------
  // 4. CẬP NHẬT ẢNH ĐẠI DIỆN (AVATAR)
  // ---------------------------------------------------------
  async updateAvatar(userId: number, imageUrl: string) {
    const updatedUser = await this.prisma.user.update({
      where: { id: userId },
      data: { avatar: imageUrl },
    });

    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { password, ...safeUser } = updatedUser;
    return safeUser;
  }
}
