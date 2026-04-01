import { Module } from '@nestjs/common';
import { AuthService } from './auth.service';
import { AuthController } from './auth.controller';
import { PrismaModule } from 'src/prisma/prisma.module'; // Import PrismaModule để dùng DB
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './jwt.strategy';
import { PassportModule } from '@nestjs/passport';

@Module({
  imports: [
    PrismaModule, // Cho phép Auth dùng Database
    PassportModule.register({ defaultStrategy: 'jwt' }),
    JwtModule.register({
      global: true, // Cho phép dùng JWT ở mọi nơi
      secret: process.env.JWT_SECRET || 'bi_mat_khong_duoc_bat_mi_123', // Lấy mã bí mật từ .env
      signOptions: { expiresIn: '1d' }, // Vé có hạn trong 1 ngày (1d)
    }),
  ],
  controllers: [AuthController],
  providers: [AuthService, JwtStrategy],
  exports: [JwtStrategy, PassportModule],
})
export class AuthModule {}
