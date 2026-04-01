import {
  Injectable,
  CanActivate,
  ExecutionContext,
  ForbiddenException,
} from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import type { AuthRequest } from '../interfaces/auth-request.interface';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    // 1. Nhìn xem API này có dán biển báo quyền gì không (VD: cần quyền ADMIN)
    const requiredRoles = this.reflector.getAllAndOverride<string[]>('roles', [
      context.getHandler(),
      context.getClass(),
    ]);

    // Nếu không dán biển báo gì, tức là ai cũng vào được -> Cho qua
    if (!requiredRoles) {
      return true;
    }

    // 2. Lấy thẻ từ (user) của người đang truy cập
    const request = context.switchToHttp().getRequest<AuthRequest>();
    const user = request.user;

    // Đề phòng trường hợp lỗi không có user (chưa đăng nhập)
    if (!user) {
      throw new ForbiddenException(
        'Bạn chưa đăng nhập hoặc token không hợp lệ!',
      );
    }

    // 3. Kiểm tra xem quyền của người này có nằm trong danh sách được phép không
    const hasRole = requiredRoles.includes(user.role);

    if (!hasRole) {
      throw new ForbiddenException(
        'Bạn không có quyền hạn (ADMIN) để thực hiện hành động này!',
      );
    }

    return true;
  }
}
