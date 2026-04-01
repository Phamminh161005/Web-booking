import { Request } from 'express';
export interface UserPayload {
    id: number;
    email: string;
    role: string;
    fullName?: string;
}
export interface AuthRequest extends Request {
    user: UserPayload;
}
