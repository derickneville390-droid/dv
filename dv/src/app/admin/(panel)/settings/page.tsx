// app/admin/(panel)/settings/page.tsx (NEW)
import type { Metadata } from "next";
import { Suspense } from "react";
import { SettingsForm } from "@/components/admin/settings-form";
import { getSettings } from "@/lib/data/store";

export const metadata: Metadata = { title: "Settings" };

function SettingsSkeleton() {
  return (
    <div className="space-y-4" role="status">
      <span className="sr-only">Loading</span>
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
      <div className="h-24 animate-pulse rounded-2xl bg-panel" />
    </div>
  );
}

async function SettingsContent() {
  let settings;
  try {
    settings = await getSettings();
  } catch (err) {
    console.error("[settings] could not load", err);
    return (
      <div className="rounded-2xl border border-line bg-panel p-4 text-sm text-danger">
        Could not load your settings. Please refresh the page.
      </div>
    );
  }
  return <SettingsForm settings={settings} />;
}

export default function SettingsPage() {
  return (
    <div className="space-y-5">
      <div className="space-y-1">
        <h1 className="font-heading text-2xl font-bold text-ink">Settings</h1>
        <p className="text-sm text-muted">
          Choose where customer orders go and set your store name and logo.
        </p>
      </div>
      <Suspense fallback={<SettingsSkeleton />}>
        <SettingsContent />
      </Suspense>
    </div>
  );
}