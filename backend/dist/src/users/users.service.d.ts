import { PrismaService } from 'src/prisma/prisma.service';
import { UpdateProfileDto } from './dto/update-user.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
export declare class UsersService {
    private readonly prisma;
    constructor(prisma: PrismaService);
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
    }>;
}
