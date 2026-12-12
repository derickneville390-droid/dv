// components/admin/admin-nav.tsx (NEW)
"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ExternalLink,
  KeyRound,
  LayoutDashboard,
  Lock,
  LogOut,
  Package,
  Settings as SettingsIcon,
  ShoppingBag,
  Tags,
  Users,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { logoutAction } from "@/lib/admin/auth-actions";

const TABS: { href: string; label: string; icon: LucideIcon }[] = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/products", label: "Products", icon: Package },
  { href: "/admin/categories", label: "Categories", icon: Tags },
  { href: "/admin/visitors", label: "Visitors", icon: Users },
  { href: "/admin/orders", label: "Orders", icon: ShoppingBag },
  { href: "/admin/settings", label: "Settings", icon: SettingsIcon },
  { href: "/admin/password", label: "Password", icon: KeyRound },
];

export function AdminNav({ storeName }: { storeName: string }) {
  const pathname = usePathname();

  // Dashboard is the parent of every page, so it only matches exactly.
  function isActive(href: string): boolean {
    if (href === "/admin") return pathname === "/admin";
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-vault/90 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex w-full max-w-5xl items-center gap-3 px-4 py-2 sm:px-6">
        <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-gold/15 text-gold">
          <Lock className="h-5 w-5" aria-hidden="true" />
        </div>
        <p className="min-w-0 flex-1 truncate font-heading font-bold text-ink">
          {storeName} admin
        </p>
        <Link
          href="/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="View store"
          className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm text-muted hover:text-ink"
        >
          <ExternalLink className="h-4 w-4" aria-hidden="true" />
          <span className="hidden min-[400px]:inline">View store</span>
        </Link>
        <form action={logoutAction}>
          <button
            type="submit"
            className="flex min-h-11 items-center gap-1.5 rounded-xl px-3 text-sm text-muted hover:text-danger"
          >
            <LogOut className="h-4 w-4" aria-hidden="true" />
            <span>Log out</span>
          </button>
        </form>
      </div>
      <nav aria-label="Admin sections" className="mx-auto w-full max-w-5xl">
        <ul className="no-scrollbar flex gap-1 overflow-x-auto px-4 sm:px-6">
          {TABS.map(({ href, label, icon: Icon }) => {
            const active = isActive(href);
            return (
              <li key={href} className="shrink-0">
                <Link
                  href={href}
                  aria-current={active ? "page" : undefined}
                  className={`flex min-h-11 items-center gap-2 border-b-2 px-3 text-sm font-medium transition-colors ${
                    active
                      ? "border-gold text-gold"
                      : "border-transparent text-muted hover:text-ink"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {label}
                </Link>
              </li>
            );
          })}
        </ul>
      </nav>
    </header>
  );
}