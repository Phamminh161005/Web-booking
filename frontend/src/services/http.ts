import axios from "axios";
import { syncCookiesFromLocalStorage } from "./session";

export const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api/v1";

const http = axios.create({
  baseURL: API_BASE_URL,
});

function getCookieValue(name: string): string | undefined {
  if (typeof document === "undefined") return undefined;
  const prefix = `${name}=`;
  const row = document.cookie.split("; ").find((c) => c.startsWith(prefix));
  return row ? row.slice(prefix.length) : undefined;
}

http.interceptors.request.use((config) => {
  if (typeof window !== "undefined") {
    syncCookiesFromLocalStorage();
    const cookieToken = getCookieValue("token");
    const localToken = localStorage.getItem("token");
    const token = localToken || cookieToken;
    if (token) {
      config.headers = config.headers || {};
      config.headers.Authorization = `Bearer ${token}`;
    }
  }

  return config;
});

export default http;
