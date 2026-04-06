import { UsersService } from './users.service';
import { UpdateProfileDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import type { AuthRequest } from '../auth/interfaces/auth-request.interface';
export declare class UsersController {
    private readonly usersService;
    constructor(usersService: UsersService);
    getProfile(req: AuthRequest): Promise<{
        id: number;
        email: string;
        fullName: string | null;
        avatar: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        membershipTier: string | null;
        phone: string | null;
        point: number;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
    }>;
    updateProfile(req: AuthRequest, updateProfileDto: UpdateProfileDto): Promise<{
        id: number;
        email: string;
        fullName: string | null;
        avatar: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        membershipTier: string | null;
        phone: string | null;
        point: number;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
    }>;
    changePassword(req: AuthRequest, changePasswordDto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    uploadAvatar(req: AuthRequest, file: Express.Multer.File): Promise<{
        id: number;
        email: string;
        fullName: string | null;
        avatar: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        membershipTier: string | null;
        phone: string | null;
        point: number;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
    }>;
    findAll(): Promise<{
        id: number;
        email: string;
        fullName: string | null;
        avatar: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        phone: string | null;
        status: import("@prisma/client").$Enums.UserStatus;
    }[]>;
    updateStatus(id: string, status: 'ACTIVE' | 'BLOCKED'): Promise<{
        id: number;
        email: string;
        fullName: string | null;
        avatar: string | null;
        createdAt: Date;
        role: import("@prisma/client").$Enums.Role;
        address: string | null;
        membershipTier: string | null;
        phone: string | null;
        point: number;
        updatedAt: Date;
        status: import("@prisma/client").$Enums.UserStatus;
    }>;
}
