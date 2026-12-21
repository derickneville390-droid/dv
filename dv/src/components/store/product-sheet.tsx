// components/store/product-sheet.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { Check, ImageOff, ShoppingCart, Star, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/money";
import type { Product } from "@/lib/types";

type ProductSheetProps = {
  product: Product;
  open: boolean;
  onClose: () => void;
};

export function ProductSheet({ product, open, onClose }: ProductSheetProps) {
  const { add, qtyOf, hydrated } = useCart();
  const [mounted, setMounted] = useState(false);
  const [justAdded, setJustAdded] = useState(false);
  const panelRef = useRef<HTMLDivElement>(null);
  const timeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // The sheet is drawn on document.body, so wait until we are in the browser.
  useEffect(() => {
    setMounted(true);
    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, []);

  // Close on Escape while open.
  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  // Stop the page behind from scrolling, and always put it back.
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previous;
    };
  }, [open]);

  // Move focus into the sheet, and give it back to the opener on close.
  useEffect(() => {
    if (!open) return;
    const opener = document.activeElement;
    panelRef.current?.focus();
    return () => {
      if (opener instanceof HTMLElement) opener.focus();
    };
  }, [open]);

  function handleAdd() {
    add({
      id: product.id,
      name: product.name,
      price: product.price,
      imageUrl: product.imageUrl,
    });
    setJustAdded(true);
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    timeoutRef.current = setTimeout(() => setJustAdded(false), 1500);
  }

  if (!mounted) return null;

  const inCart = qtyOf(product.id);

  return createPortal(
    <AnimatePresence>
      {open && (
        <motion.div
          key="product-sheet"
          className="fixed inset-0 z-50 flex items-end justify-center"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.2 }}
        >
          <div
            aria-hidden="true"
            onClick={onClose}
            className="absolute inset-0 bg-black/70"
          />

          <motion.div
            ref={panelRef}
            role="dialog"
            aria-modal="true"
            aria-label={product.name}
            tabIndex={-1}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
            className="relative flex max-h-[90dvh] w-full max-w-3xl flex-col rounded-t-3xl border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] outline-none"
          >
            <div
              aria-hidden="true"
              className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-line"
            />

            <button
              type="button"
              onClick={onClose}
              aria-label="Close"
              className="absolute right-4 top-4 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-black/60 text-ink transition-colors hover:text-gold"
            >
              <X className="h-5 w-5" aria-hidden="true" />
            </button>

            <div className="min-h-0 flex-1 overflow-y-auto">
              <div className="relative mt-3 aspect-[4/3] w-full bg-panel-2">
                {product.imageUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={product.imageUrl}
                    alt={product.name}
                    decoding="async"
                    className="size-full object-cover"
                  />
                ) : (
                  <div className="flex size-full items-center justify-center text-muted">
                    <ImageOff className="size-12" aria-hidden="true" />
                  </div>
                )}
                {product.badge ? (
                  <span className="absolute left-3 top-3 rounded-full bg-gold px-3 py-1 text-xs font-semibold text-vault">
                    {product.badge}
                  </span>
                ) : null}
              </div>

              <div className="space-y-3 px-5 pb-4 pt-4">
                <h2 className="font-heading text-xl font-bold text-ink">
                  {product.name}
                </h2>

                {product.rating > 0 ? (
                  <div className="flex items-center gap-1 text-sm">
                    <Star
                      className="size-4 fill-gold text-gold"
                      aria-hidden="true"
                    />
                    <span className="text-ink">{product.rating.toFixed(1)}</span>
                    <span className="text-muted">({product.ratingCount})</span>
                  </div>
                ) : null}

                <div className="flex items-baseline gap-2">
                  <span className="font-heading text-2xl font-bold text-ink">
                    {formatPrice(product.price)}
                  </span>
                  {product.oldPrice !== null ? (
                    <span className="text-base text-muted line-through">
                      {formatPrice(product.oldPrice)}
                    </span>
                  ) : null}
                </div>

                {product.description ? (
                  <div className="space-y-1 border-t border-line pt-3">
                    <h3 className="text-sm font-semibold text-ink">
                      About this product
                    </h3>
                    <p className="whitespace-pre-line break-words text-sm leading-relaxed text-muted">
                      {product.description}
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            <div className="shrink-0 space-y-2 border-t border-line bg-panel px-5 pb-4 pt-4">
              {hydrated && inCart > 0 ? (
                <p className="text-center text-xs text-success">
                  In cart: {inCart}
                </p>
              ) : null}
              <Button size="lg" fullWidth onClick={handleAdd}>
                {justAdded ? (
                  <>
                    <Check className="size-5" aria-hidden="true" />
                    Added to cart
                  </>
                ) : (
                  <>
                    <ShoppingCart className="size-5" aria-hidden="true" />
                    Add to Cart
                  </>
                )}
              </Button>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>,
    document.body,
  );
}
