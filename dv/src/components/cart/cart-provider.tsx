// components/cart/cart-provider.tsx (NEW)
"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { cartTotal } from "@/lib/money";
import type { CartLine, Product } from "@/lib/types";

const STORAGE_KEY = "dv_cart_v1";
const MAX_QTY = 99;

export type CartContextValue = {
  lines: CartLine[];
  count: number;
  total: number;
  hydrated: boolean;
  add: (product: Pick<Product, "id" | "name" | "price" | "imageUrl">) => void;
  setQty: (productId: string, qty: number) => void;
  remove: (productId: string) => void;
  clear: () => void;
  qtyOf: (productId: string) => number;
};

const CartContext = createContext<CartContextValue | null>(null);

function parseLine(value: unknown): CartLine | null {
  if (typeof value !== "object" || value === null) return null;
  const v = value as Record<string, unknown>;
  if (typeof v.productId !== "string" || v.productId === "") return null;
  if (typeof v.name !== "string") return null;
  if (typeof v.price !== "number" || !Number.isFinite(v.price) || v.price < 0) return null;
  if (v.imageUrl !== null && typeof v.imageUrl !== "string") return null;
  if (typeof v.qty !== "number" || !Number.isInteger(v.qty) || v.qty < 1 || v.qty > MAX_QTY) {
    return null;
  }
  return {
    productId: v.productId,
    name: v.name,
    price: v.price,
    imageUrl: v.imageUrl,
    qty: v.qty,
  };
}

// Anything invalid in storage is ignored so a bad value can never break the page.
function readStorage(): CartLine[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const data: unknown = JSON.parse(raw);
    if (!Array.isArray(data)) return [];
    const lines: CartLine[] = [];
    const seen = new Set<string>();
    for (const item of data) {
      const line = parseLine(item);
      if (line && !seen.has(line.productId)) {
        seen.add(line.productId);
        lines.push(line);
      }
    }
    return lines;
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  // Empty on the server and first client render to avoid a hydration mismatch.
  const [lines, setLines] = useState<CartLine[]>([]);
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    setLines(readStorage());
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(lines));
    } catch {
      // storage full or blocked: the cart still works for this visit
    }
  }, [lines, hydrated]);

  useEffect(() => {
    function onStorage(event: StorageEvent) {
      if (event.key === STORAGE_KEY || event.key === null) {
        setLines(readStorage());
      }
    }
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  const add = useCallback<CartContextValue["add"]>((product) => {
    setLines((prev) => {
      const existing = prev.find((l) => l.productId === product.id);
      if (existing) {
        return prev.map((l) =>
          l.productId === product.id ? { ...l, qty: Math.min(MAX_QTY, l.qty + 1) } : l
        );
      }
      return [
        ...prev,
        {
          productId: product.id,
          name: product.name,
          price: product.price,
          imageUrl: product.imageUrl,
          qty: 1,
        },
      ];
    });
  }, []);

  const setQty = useCallback((productId: string, qty: number) => {
    setLines((prev) => {
      const safe = Number.isFinite(qty) ? Math.floor(qty) : 0;
      if (safe <= 0) return prev.filter((l) => l.productId !== productId);
      const capped = Math.min(MAX_QTY, safe);
      return prev.map((l) => (l.productId === productId ? { ...l, qty: capped } : l));
    });
  }, []);

  const remove = useCallback((productId: string) => {
    setLines((prev) => prev.filter((l) => l.productId !== productId));
  }, []);

  const clear = useCallback(() => setLines([]), []);

  const qtyOf = useCallback(
    (productId: string) => lines.find((l) => l.productId === productId)?.qty ?? 0,
    [lines]
  );

  const value = useMemo<CartContextValue>(
    () => ({
      lines,
      count: lines.reduce((sum, l) => sum + l.qty, 0),
      total: cartTotal(lines),
      hydrated,
      add,
      setQty,
      remove,
      clear,
      qtyOf,
    }),
    [lines, hydrated, add, setQty, remove, clear, qtyOf]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error("useCart must be used inside <CartProvider>.");
  }
  return ctx;
}