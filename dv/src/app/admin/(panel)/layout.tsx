// app/admin/(panel)/layout.tsx
import type { Metadata } from "next";
import type { ReactNode } from "react";
import { AdminNav } from "@/components/admin/admin-nav";
import { requireAdmin } from "@/lib/admin/session";
import { createAdminClient } from "@/lib/supabase/admin";

// Admin pages depend on cookies and live data, so never pre-build them.
export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { default: "Admin", template: "%s | Admin" },
  robots: { index: false, follow: false },
};

const FALLBACK_NAME = "Dark Vault";

// A missing name must never break the panel, so every failure falls back.
async function loadStoreName(): Promise<string> {
  try {
    const supabase = createAdminClient();
    const { data, error } = await supabase
      .from("settings")
      .select("store_name")
      .eq("id", 1)
      .maybeSingle();
    if (error) {
      console.error("[admin] could not load store name", error.message);
      return FALLBACK_NAME;
    }
    const name: unknown = data?.store_name;
    return typeof name === "string" && name.trim() !== "" ? name.trim() : FALLBACK_NAME;
  } catch (err) {
    console.error(
      "[admin] store name lookup crashed",
      err instanceof Error ? err.message : "unknown error"
    );
    return FALLBACK_NAME;
  }
}

export default async function AdminPanelLayout({
  children,
}: {
  children: ReactNode;
}) {
  await requireAdmin();
  const storeName = await loadStoreName();

  return (
    <>
      <AdminNav storeName={storeName} />
      <main className="mx-auto w-full max-w-5xl px-4 pb-24 pt-6 sm:px-6">
        {children}
      </main>
    </>
  );
}
