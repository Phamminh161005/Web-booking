import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

function readJwtRole(token: string | undefined): string | undefined {
  if (!token) return undefined;
  try {
    const parts = token.split(".");
    if (parts.length !== 3) return undefined;
    const base64 = parts[1].replace(/-/g, "+").replace(/_/g, "/");
    const padded = base64.padEnd(base64.length + ((4 - (base64.length % 4)) % 4), "=");
    const json = JSON.parse(atob(padded)) as { role?: string };
    return json.role;
  } catch {
    return undefined;
  }
}

export function middleware(req: NextRequest) {
  const roleCookie = req.cookies.get("role")?.value;
  const token = req.cookies.get("token")?.value;
  const roleFromJwt = readJwtRole(token ?? undefined);
  const role = roleFromJwt ?? roleCookie;

  const url = req.nextUrl.pathname;

  // ADMIN — chỉ tin role trong JWT (cookie token), tránh cookie role giả / lệch Bearer
  if (url.startsWith("/admin")) {
    if (roleFromJwt !== "ADMIN") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // AGENT
  if (url.startsWith("/agent")) {
    if (roleFromJwt !== "AGENT") {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  // USER
  if (url.startsWith("/user")) {
    if (!role) {
      return NextResponse.redirect(new URL("/", req.url));
    }
  }

  return NextResponse.next();
}
