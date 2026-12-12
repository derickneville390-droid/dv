import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";

// Must match lib/admin/session.ts.
const ADMIN_COOKIE = "dv_admin";

function hasValidSession(raw: string | undefined): boolean {
  try {
    const secret = process.env.ADMIN_SESSION_SECRET;
    if (!raw || !secret || secret.length < 9) return false;

    const match = /^(\d{1,15})\.([0-9a-f]{64})$/.exec(raw);
    if (!match) return false;
    if (Number(match[1]) <= Date.now()) return false;

    const given = Buffer.from(match[2], "hex");
    const expected = createHmac("sha256", secret).update(match[1]).digest();
    return given.length === expected.length && timingSafeEqual(given, expected);
  } catch {
    return false;
  }
}

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  if (pathname === "/admin/login") return NextResponse.next();

  if (!hasValidSession(request.cookies.get(ADMIN_COOKIE)?.value)) {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }
  return NextResponse.next();
}

export const config = {
  matcher: ["/admin/:path*"],
};