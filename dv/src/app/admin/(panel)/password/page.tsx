// app/admin/(panel)/password/page.tsx (NEW)
import type { Metadata } from "next";
import { PasswordForm } from "@/components/admin/password-form";

export const metadata: Metadata = { title: "Password" };

export default function PasswordPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Password</h1>
        <p className="text-sm text-muted">
          Change the password you use to sign in here.
        </p>
      </div>

      <PasswordForm />

      <div className="rounded-2xl border border-line bg-panel p-4">
        <p className="text-sm text-muted">
          Use a long password that you do not use anywhere else.
        </p>
      </div>
    </div>
  );
}