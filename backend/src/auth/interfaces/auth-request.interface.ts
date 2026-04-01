import { Request } from 'express'; // Lấy kiểu Request chuẩn của Express

// Định nghĩa lại cấu trúc User (phải khớp với cái trả về từ jwt.strategy.ts)
export interface UserPayload {
  id: number;
  email: string;
  role: string;
  fullName?: string;
}

// Tạo ra kiểu Request mới: Kế thừa Request cũ + thêm biến user
export interface AuthRequest extends Request {
  user: UserPayload;
}
