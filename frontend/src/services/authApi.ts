import http from "./http";

interface RegisterData {
  email: string;
  password: string;
  fullName: string;
  phone: string;
}

interface LoginData {
  email: string;
  password: string;
}

export const register = (data: RegisterData) =>
  http.post("/auth/register", data);

export const login = (data: LoginData) => http.post("/auth/login", data);

export const getProfile = () => http.get("/auth/profile");
