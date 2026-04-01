import { SetMetadata } from '@nestjs/common';

// Hàm này giúp chúng ta dán nhãn vai trò lên các API. Ví dụ: @Roles('ADMIN')
export const Roles = (...roles: string[]) => SetMetadata('roles', roles);
