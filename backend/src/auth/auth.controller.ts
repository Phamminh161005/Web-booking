import {
  Controller,
  Post,
  Body,
  Get,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { AuthRequest } from './interfaces/auth-request.interface'; // <--- 1. Import vào
import { ApiBearerAuth, ApiOperation, ApiTags } from '@nestjs/swagger';

@ApiTags('Authentication')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('register')
  @ApiOperation({ summary: 'Đăng ký tài khoản thành viên mới' })
  register(@Body() body: RegisterDto) {
    return this.authService.register(body);
  }

  @Post('login')
  @ApiOperation({ summary: 'Đăng nhập lấy Token' })
  login(@Body() body: LoginDto) {
    return this.authService.login(body);
  }

  // --- API Lấy thông tin bản thân ---
  @UseGuards(AuthGuard('jwt'))
  @Get('profile')
  @ApiBearerAuth('JWT-auth')
  @ApiOperation({ summary: 'Lấy thông tin profile (Yêu cầu đăng nhập)' })
  getProfile(@Request() req: AuthRequest) {
    // <--- 2. Gán kiểu AuthRequest vào đây
    // Lúc này VS Code đã hiểu req.user là gì, không còn báo đỏ nữa
    console.log('ME endpoint called');
    console.log(req.headers); // Xem thông tin user được gán vào req.user
    return req.user;
  }
}
