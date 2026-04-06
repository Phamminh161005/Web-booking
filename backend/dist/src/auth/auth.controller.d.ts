import { AuthService } from './auth.service';
import { RegisterDto } from './dto/register.dto';
import { LoginDto } from './dto/login.dto';
import type { AuthRequest } from './interfaces/auth-request.interface';
export declare class AuthController {
    private readonly authService;
    constructor(authService: AuthService);
    register(body: RegisterDto): Promise<{
        id: number;
        email: string;
        password: string;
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
    login(body: LoginDto): Promise<{
        accessToken: string;
        user: {
            id: number;
            email: string;
            fullName: string | null;
            role: import("@prisma/client").$Enums.Role;
        };
    }>;
    getProfile(req: AuthRequest): import("./interfaces/auth-request.interface").UserPayload;
}
