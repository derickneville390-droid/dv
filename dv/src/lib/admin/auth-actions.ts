// lib/admin/auth-actions.ts (NEW)
"use server";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { createAdminClient } from "@/lib/supabase/admin";
import {
  createAdminSession,
  destroyAdminSession,
  requireAdmin,
} from "@/lib/admin/session";
import type { ActionState } from "@/lib/types";

const MAX_ATTEMPTS = 5;
const WINDOW_MS = 15 * 60 * 1000;

// Best-effort only: serverless instances each have their own memory,
// so this slows guessing down but cannot fully stop it.
const failedAttempts = new Map<string, { count: number; windowStart: number }>();

async function getClientIp(): Promise<string> {
  const h = await headers();
  const first = h.get("x-forwarded-for")?.split(",")[0]?.trim();
  return first || "unknown";
}

function isBlocked(ip: string): boolean {
  const entry = failedAttempts.get(ip);
  if (!entry) return false;
  if (Date.now() - entry.windowStart >= WINDOW_MS) {
    failedAttempts.delete(ip);
    return false;
  }
  return entry.count >= MAX_ATTEMPTS;
}

function recordFailure(ip: string): void {
  const now = Date.now();
  const entry = failedAttempts.get(ip);
  if (!entry || now - entry.windowStart >= WINDOW_MS) {
    failedAttempts.set(ip, { count: 1, windowStart: now });
    return;
  }
  entry.count += 1;
}

function text(value: FormDataEntryValue | null): string {
  return typeof value === "string" ? value : "";
}

const loginSchema = z.object({
  password: z.string().min(1).max(200),
});

export async function loginAction(
  prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  void prev;
  const ip = await getClientIp();

  if (isBlocked(ip)) {
    return { ok: false, message: "Too many attempts. Try again in 15 minutes." };
  }

  const parsed = loginSchema.safeParse({ password: text(formData.get("password")) });
  if (!parsed.success) {
    return { ok: false, message: "Please enter your password." };
  }

  let verified = false;
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("verify_admin_password", {
      p_password: parsed.data.password,
    });
    if (error) {
      console.error("[admin] password check failed", error.message);
      return { ok: false, message: "Something went wrong. Please try again." };
    }
    verified = data === true;
  } catch (err) {
    console.error(
      "[admin] password check crashed",
      err instanceof Error ? err.message : "unknown error"
    );
    return { ok: false, message: "Something went wrong. Please try again." };
  }

  if (!verified) {
    recordFailure(ip);
    return { ok: false, message: "Wrong password." };
  }

  failedAttempts.delete(ip);

  try {
    await createAdminSession();
  } catch (err) {
    console.error(
      "[admin] could not create session",
      err instanceof Error ? err.message : "unknown error"
    );
    return { ok: false, message: "Could not sign you in. Check the server setup." };
  }

  // redirect throws, so it stays outside any try/catch.
  redirect("/admin");
}

export async function logoutAction(): Promise<void> {
  await destroyAdminSession();
  redirect("/admin/login");
}

const changeSchema = z
  .object({
    current: z.string().min(1, "Enter your current password.").max(200),
    next: z
      .string()
      .min(8, "New password must be at least 8 characters.")
      .max(100, "New password must be 100 characters or fewer."),
    confirm: z.string(),
  })
  .refine((d) => d.next === d.confirm, {
    message: "The two new passwords do not match.",
    path: ["confirm"],
  });

export async function changePasswordAction(
  prev: ActionState,
  formData: FormData
): Promise<ActionState> {
  void prev;
  // Layouts do not protect actions, so check here too.
  await requireAdmin();

  const parsed = changeSchema.safeParse({
    current: text(formData.get("current")),
    next: text(formData.get("next")),
    confirm: text(formData.get("confirm")),
  });
  if (!parsed.success) {
    return {
      ok: false,
      message: parsed.error.issues[0]?.message ?? "Please check the form.",
    };
  }

  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase.rpc("change_admin_password", {
      p_old: parsed.data.current,
      p_new: parsed.data.next,
    });
    if (error) {
      console.error("[admin] password change failed", error.message);
      return { ok: false, message: "Something went wrong. Please try again." };
    }
    if (data !== true) {
      return { ok: false, message: "Current password is wrong." };
    }
    return { ok: true, message: "Password changed." };
  } catch (err) {
    console.error(
      "[admin] password change crashed",
      err instanceof Error ? err.message : "unknown error"
    );
    return { ok: false, message: "Something went wrong. Please try again." };
  }
}