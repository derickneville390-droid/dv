// components/store/bottom-nav.tsx (NEW)
"use client";

import { House, ShoppingCart } from "lucide-react";
import { useCart } from "@/components/cart/cart-provider";

type BottomNavProps = {
  active: "home" | "cart";
  onHome: () => void;
  onCart: () => void;
};

export function BottomNav({ active, onHome, onCart }: BottomNavProps) {
  const { count, hydrated } = useCart();
  // Hide the badge until the cart is read from storage, so it never flashes a wrong number.
  const showBadge = hydrated && count > 0;

  const tabBase =
    "relative flex min-h-14 flex-1 flex-col items-center justify-center gap-1 text-xs font-medium transition-colors";

  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 border-t border-line bg-panel/95 pb-[env(safe-area-inset-bottom)] backdrop-blur"
    >
      <div className="mx-auto flex w-full max-w-3xl">
        <button
          type="button"
          onClick={onHome}
          aria-current={active === "home" ? "page" : undefined}
          className={`${tabBase} ${active === "home" ? "text-gold" : "text-muted"}`}
        >
          <House className="h-5 w-5" aria-hidden="true" />
          <span>Home</span>
        </button>

        <button
          type="button"
          onClick={onCart}
          aria-current={active === "cart" ? "page" : undefined}
          aria-label={showBadge ? `Cart, ${count} items` : undefined}
          className={`${tabBase} ${active === "cart" ? "text-gold" : "text-muted"}`}
        >
          <span className="relative">
            <ShoppingCart className="h-5 w-5" aria-hidden="true" />
            {showBadge && (
              <span
                aria-hidden="true"
                className="absolute -right-3 -top-2 flex h-4 min-w-4 items-center justify-center rounded-full bg-gold px-1 text-[10px] font-bold leading-none text-vault"
              >
                {count > 99 ? "99+" : count}
              </span>
            )}
          </span>
          <span>Cart</span>
        </button>
      </div>
    </nav>
  );
}