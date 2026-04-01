export interface JwtPayload {
  sub: number; // ID của user (theo chuẩn JWT gọi là 'sub' - subject)
  email: string;
  role: string;
}
