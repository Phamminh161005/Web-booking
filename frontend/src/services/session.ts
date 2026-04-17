export interface SessionUser {
  id: number;
  email: string;
  fullName?: string | null;
  role: "ADMIN" | "AGENT" | "USER";
}

export function setSession(token: string, user: SessionUser) {
  if (typeof window === "undefined") return;

  localStorage.setItem("token", token);
  localStorage.setItem("role", user.role);
  localStorage.setItem("user", JSON.stringify(user));

  document.cookie = `role=${user.role}; path=/`;
  document.cookie = `token=${token}; path=/`;
}

export function clearSession() {
  if (typeof window === "undefined") return;

  localStorage.removeItem("token");
  localStorage.removeItem("role");
  localStorage.removeItem("user");

  document.cookie = "role=; path=/; max-age=0";
  document.cookie = "token=; path=/; max-age=0";
}

/** Nhất quán cookie (middleware) với localStorage (Bearer). Tránh 403 do hai nguồn token lệch nhau. */
function readRoleFromJwt(token: string): SessionUser["role"] | undefined {
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return undefined;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(
      base64.length + ((4 - (base64.length % 4)) % 4),
      "=",
    );
    const json = JSON.parse(atob(padded)) as { role?: string };
    if (json.role === "ADMIN" || json.role === "AGENT" || json.role === "USER") {
      return json.role;
    }
    return undefined;
  } catch {
    return undefined;
  }
}

export function syncCookiesFromLocalStorage() {
  if (typeof window === "undefined") return;

  const token = localStorage.getItem("token");
  if (!token) return;

  document.cookie = `token=${token}; path=/`;
  const roleFromJwt = readRoleFromJwt(token);
  if (roleFromJwt) {
    document.cookie = `role=${roleFromJwt}; path=/`;
  } else {
    const role = localStorage.getItem("role");
    if (role) {
      document.cookie = `role=${role}; path=/`;
    }
  }
}

export function getSessionUser() {
  if (typeof window === "undefined") return null;

  const rawUser = localStorage.getItem("user");
  if (!rawUser) return null;

  try {
    return JSON.parse(rawUser) as SessionUser;
  } catch {
    return null;
  }
}
