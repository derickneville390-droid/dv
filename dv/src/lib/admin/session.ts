// lib/admin/session.ts (NEW)
import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export const ADMIN_COOKIE = "dv_admin";

const SESSION_SECONDS = 8 * 60 * 60;

// Private helper: a weak or missing secret must never produce a usable session.
function getSecret(): string {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 9) {
    throw new Error("ADMIN_SESSION_SECRET must be at least 9 characters.");
  }
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

export async function createAdminSession(): Promise<void> {
  const expiresAt = String(Date.now() + SESSION_SECONDS * 1000);
  const value = `${expiresAt}.${sign(expiresAt)}`;
  const store = await cookies();
  store.set(ADMIN_COOKIE, value, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_SECONDS,
  });
}

export async function destroyAdminSession(): Promise<void> {
  const store = await cookies();
  store.delete(ADMIN_COOKIE);
}

export async function isAdmin(): Promise<boolean> {
  try {
    const store = await cookies();
    const raw = store.get(ADMIN_COOKIE)?.value;
    if (!raw) return false;

    const match = /^(\d{1,15})\.([0-9a-f]{64})$/.exec(raw);
    if (!match) return false;

    const expiresAtText = match[1];
    const signature = match[2];
    if (Number(expiresAtText) <= Date.now()) return false;

    const given = Buffer.from(signature, "hex");
    const expected = Buffer.from(sign(expiresAtText), "hex");
    // timingSafeEqual throws on different lengths, so check first.
    if (given.length !== expected.length) return false;
    return timingSafeEqual(given, expected);
  } catch (err) {
    console.error(
      "[admin] session check failed",
      err instanceof Error ? err.message : "unknown error"
    );
    return false;
  }
}

export async function requireAdmin(): Promise<void> {
  if (!(await isAdmin())) {
    redirect("/admin/login");
  }
}