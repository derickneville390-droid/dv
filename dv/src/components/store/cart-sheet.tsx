// components/store/cart-sheet.tsx (NEW)
"use client";

import { useEffect, useRef } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Minus, Plus, ShoppingBag, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useCart } from "@/components/cart/cart-provider";
import { formatPrice } from "@/lib/money";
import { buildContactUrl, buildOrderMessage } from "@/lib/order-message";
import { logOrderClickAction } from "@/lib/store/actions";
import type { ContactMethod, StoreSettings } from "@/lib/types";
import { getVisitorId } from "@/lib/visitor";

type CartSheetProps = {
  open: boolean;
  onClose: () => void;
  settings: Pick<
    StoreSettings,
    "storeName" | "contactMethod" | "telegramLink" | "whatsappLink"
  >;
};

export function CartSheet({ open, onClose, settings }: CartSheetProps) {
  const { lines, total, setQty, remove, clear } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);

  // Whatsapp is only used when it is chosen AND a link exists; otherwise Telegram.
  const channel: ContactMethod =
    settings.contactMethod === "whatsapp" &&
    settings.whatsappLink !== null &&
    settings.whatsappLink.trim() !== ""
      ? "whatsapp"
      : "telegram";

  // Close on Escape while the sheet is open.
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

  const handleOrder = () => {
    if (lines.length === 0) return;

    const message = buildOrderMessage(
      settings.storeName,
      lines.map((line) => ({
        name: line.name,
        price: line.price,
        qty: line.qty,
      })),
    );
    const url = buildContactUrl(settings, message);

    // Not awaited: the link must open inside this click, or popup blockers may stop it.
    logOrderClickAction({
      visitorId: getVisitorId(),
      channel,
      items: lines.map((line) => ({
        productId: line.productId,
        qty: line.qty,
      })),
    }).catch(() => undefined);

    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (opened === null) {
      window.location.assign(url);
    }
    // The cart is kept: the customer may not finish the chat.
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="cart-sheet"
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
            aria-label="Your cart"
            tabIndex={-1}
            initial={{ y: "100%" }}
            animate={{ y: 0 }}
            exit={{ y: "100%" }}
            transition={{ type: "tween", duration: 0.28, ease: "easeOut" }}
            className="relative flex max-h-[85dvh] w-full max-w-3xl flex-col rounded-t-3xl border-t border-line bg-panel pb-[env(safe-area-inset-bottom)] outline-none"
          >
            <div
              aria-hidden="true"
              className="mx-auto mt-3 h-1.5 w-12 shrink-0 rounded-full bg-line"
            />

            <div className="flex shrink-0 items-center justify-between px-5 pb-2 pt-3">
              <h2 className="font-heading text-lg font-bold text-ink">
                Your Cart
              </h2>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close cart"
                className="flex h-10 w-10 items-center justify-center rounded-full bg-panel-2 text-muted transition-colors hover:text-ink"
              >
                <X className="h-5 w-5" aria-hidden="true" />
              </button>
            </div>

            {lines.length === 0 ? (
              <div className="flex flex-col items-center gap-3 px-6 py-12 text-center">
                <span className="flex h-16 w-16 items-center justify-center rounded-full bg-panel-2 text-gold">
                  <ShoppingBag className="h-7 w-7" aria-hidden="true" />
                </span>
                <p className="font-heading text-base font-semibold text-ink">
                  Your cart is empty
                </p>
                <p className="text-sm text-muted">
                  Add something you like and it will show up here.
                </p>
              </div>
            ) : (
              <>
                <ul className="min-h-0 flex-1 space-y-3 overflow-y-auto px-5 py-2">
                  {lines.map((line) => (
                    <li
                      key={line.productId}
                      className="flex items-center gap-3 rounded-2xl border border-line bg-panel-2 p-3"
                    >
                      <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl bg-panel">
                        {line.imageUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={line.imageUrl}
                            alt={line.name}
                            className="h-full w-full object-cover"
                          />
                        ) : (
                          <div className="flex h-full w-full items-center justify-center text-muted">
                            <ShoppingBag className="h-6 w-6" aria-hidden="true" />
                          </div>
                        )}
                      </div>

                      <div className="min-w-0 flex-1">
                        <p className="truncate text-sm font-medium text-ink">
                          {line.name}
                        </p>
                        <p className="text-sm font-semibold text-gold">
                          {formatPrice(line.price * line.qty)}
                        </p>
                        <div className="mt-1 flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => setQty(line.productId, line.qty - 1)}
                            disabled={line.qty <= 1}
                            aria-label={`Decrease quantity of ${line.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-panel text-ink disabled:opacity-40"
                          >
                            <Minus className="h-4 w-4" aria-hidden="true" />
                          </button>
                          <span
                            className="min-w-6 text-center text-sm font-medium text-ink"
                            aria-live="polite"
                          >
                            {line.qty}
                          </span>
                          <button
                            type="button"
                            onClick={() => setQty(line.productId, line.qty + 1)}
                            aria-label={`Increase quantity of ${line.name}`}
                            className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-panel text-ink"
                          >
                            <Plus className="h-4 w-4" aria-hidden="true" />
                          </button>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={() => remove(line.productId)}
                        aria-label={`Remove ${line.name}`}
                        className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg text-muted transition-colors hover:text-danger"
                      >
                        <Trash2 className="h-5 w-5" aria-hidden="true" />
                      </button>
                    </li>
                  ))}
                </ul>

                <div className="sticky bottom-0 shrink-0 space-y-3 border-t border-line bg-panel px-5 pb-4 pt-4">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-muted">Total</span>
                    <span className="font-heading text-xl font-bold text-ink">
                      {formatPrice(total)}
                    </span>
                  </div>
                  <Button size="lg" fullWidth onClick={handleOrder}>
                    Get Product
                  </Button>
                  <p className="text-center text-xs text-muted">
                    {channel === "whatsapp"
                      ? "You will finish your order on WhatsApp."
                      : "You will finish your order on Telegram."}
                  </p>
                  <div className="flex justify-center">
                    <Button variant="ghost" onClick={clear}>
                      Clear cart
                    </Button>
                  </div>
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}