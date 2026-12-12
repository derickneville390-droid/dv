// components/store/top-bar.tsx (NEW)
"use client";

import { AnimatePresence, motion } from "framer-motion";
import Image from "next/image";
import { ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

type TopBarProps = {
  storeName: string;
  onCartClick: () => void;
};

export function TopBar({ storeName, onCartClick }: TopBarProps) {
  const { count, hydrated } = useCart();
  const showBadge = hydrated && count > 0;

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-vault/85 pt-[env(safe-area-inset-top)] backdrop-blur">
      <div className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2">
        <div className="flex min-w-0 items-center gap-3">
          <Image
            src="/logo.png"
            alt={`${storeName} logo`}
            width={40}
            height={40}
            priority
            className="size-10 shrink-0 rounded-xl object-cover"
          />
          <span className="truncate font-heading font-bold text-ink">{storeName}</span>
        </div>

        <button
          type="button"
          onClick={onCartClick}
          aria-label="Open cart"
          className="relative flex size-12 items-center justify-center rounded-xl text-ink transition hover:bg-panel-2 active:scale-95"
        >
          <ShoppingCart className="size-6" aria-hidden="true" />
          <AnimatePresence>
            {showBadge ? (
              <motion.span
                key={count}
                initial={{ scale: 0.4, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                exit={{ scale: 0.4, opacity: 0 }}
                transition={{ type: "spring", stiffness: 500, damping: 20 }}
                className="absolute right-1 top-1 flex min-w-5 items-center justify-center rounded-full bg-gold px-1 text-[11px] font-bold leading-5 text-vault"
              >
                {count > 99 ? "99+" : count}
              </motion.span>
            ) : null}
          </AnimatePresence>
        </button>
      </div>
    </header>
  );
}