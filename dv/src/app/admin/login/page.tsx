// app/admin/login/page.tsx
import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock } from "lucide-react";
import { isAdmin } from "@/lib/admin/session";
import { LoginForm } from "@/components/admin/login-form";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Admin login",
  robots: { index: false, follow: false },
};

export default async function AdminLoginPage() {
  // Already signed in: skip the form.
  if (await isAdmin()) {
    redirect("/admin");
  }

  return (
    <div className="flex min-h-dvh items-center justify-center p-4">
      <div className="w-full max-w-sm rounded-2xl border border-line bg-panel p-6 shadow-glow">
        <div className="mb-5 flex flex-col items-center text-center">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-gold/15 text-gold">
            <Lock className="h-6 w-6" aria-hidden="true" />
          </div>
          <h1 className="font-heading text-2xl font-bold text-ink">Admin login</h1>
          <p className="mt-1 text-sm text-muted">
            Enter your password to manage the store.
          </p>
        </div>
        <LoginForm />
        <div className="mt-5 text-center">
          <Link href="/" className="text-xs text-muted hover:text-ink">
            Back to the store
          </Link>
        </div>
      </div>
    </div>
  );
}
