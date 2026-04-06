import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    getProfile(userId: number): Promise<{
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
    updateProfile(userId: number, dto: UpdateProfileDto): Promise<{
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
    changePassword(userId: number, dto: ChangePasswordDto): Promise<{
        message: string;
    }>;
    updateAvatar(userId: number, imageUrl: string): Promise<{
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
    updateStatus(userId: number, status: 'ACTIVE' | 'BLOCKED'): Promise<{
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
