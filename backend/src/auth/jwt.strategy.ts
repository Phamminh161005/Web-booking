import { ExtractJwt, Strategy } from 'passport-jwt';
import { PassportStrategy } from '@nestjs/passport';
import { Injectable, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { JwtPayload } from './interfaces/jwt-payload.interface';

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy, 'jwt') {
  constructor(
    private prisma: PrismaService,
    // (Optional) Nên dùng ConfigService thay vì process.env trực tiếp để đúng chuẩn NestJS
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: process.env.JWT_SECRET || 'bi_mat_khong_duoc_bat_mi_123',
    });
  }

  // Thay 'any' bằng 'JwtPayload'
  async validate(payload: JwtPayload) {
    console.log('JWT Strategy running', payload);
    // Check kỹ hơn: Tìm trong DB xem user này còn tồn tại không?
    // (Phòng trường hợp user bị xóa nhưng token vẫn còn hạn)
    const user = await this.prisma.user.findUnique({
      where: { id: payload.sub },
    });
    console.log('User found in DB:', user);
    if (!user) {
      throw new UnauthorizedException('Người dùng không còn tồn tại');
    }

    // Trả về user object (đã bỏ password) để gán vào req.user
    return {
      id: user.id,
      email: user.email,
      role: user.role,
      fullName: user.fullName,
    };
  }
}
