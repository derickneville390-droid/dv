// components/store/cart-sheet.tsx
"use client";

import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowLeft,
  MessageCircle,
  Minus,
  Plus,
  Send,
  ShoppingBag,
  Trash2,
  X,
} from "lucide-react";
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
  settings: Pick<StoreSettings, "storeName" | "telegramLink" | "whatsappLink">;
};

const CHANNEL_LABEL: Record<ContactMethod, string> = {
  telegram: "Telegram",
  whatsapp: "WhatsApp",
};

export function CartSheet({ open, onClose, settings }: CartSheetProps) {
  const { lines, total, setQty, remove, clear } = useCart();
  const panelRef = useRef<HTMLDivElement>(null);
  const [choosing, setChoosing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  // Only channels the admin has set up are offered.
  const channels: ContactMethod[] = [];
  if (settings.telegramLink.trim() !== "") channels.push("telegram");
  if ((settings.whatsappLink ?? "").trim() !== "") channels.push("whatsapp");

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

  // Start fresh every time the cart is closed.
  useEffect(() => {
    if (!open) {
      setChoosing(false);
      setNotice(null);
    }
  }, [open]);

  const order = (channel: ContactMethod) => {
    if (lines.length === 0) return;

    const message = buildOrderMessage(
      settings.storeName,
      lines.map((line) => ({
        name: line.name,
        price: line.price,
        qty: line.qty,
      })),
    );
    const url = buildContactUrl(settings, channel, message);
    if (url === null) return;

    // Not awaited: the link must open inside this click, or popup blockers may stop it.
    logOrderClickAction({
      visitorId: getVisitorId(),
      channel,
      items: lines.map((line) => ({
        productId: line.productId,
        qty: line.qty,
      })),
    }).catch(() => undefined);

    // Telegram may ignore the pre-filled text, so keep a copy ready to paste.
    if (channel === "telegram") {
      try {
        void navigator.clipboard.writeText(message).catch(() => undefined);
        setNotice(
          "Your order was copied. If the chat opens empty, just paste it.",
        );
      } catch {
        setNotice(null);
      }
    } else {
      setNotice(null);
    }

    const opened = window.open(url, "_blank", "noopener,noreferrer");
    if (opened === null) {
      window.location.assign(url);
    }

    setChoosing(false);
    // The cart is kept: the customer may not finish the chat.
  };

  const handleGetProduct = () => {
    if (lines.length === 0 || channels.length === 0) return;
    if (channels.length === 1) {
      order(channels[0]);
      return;
    }
    setNotice(null);
    setChoosing(true);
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

                  {channels.length === 0 ? (
                    <p className="rounded-xl border border-line bg-panel-2 px-3 py-3 text-center text-sm text-muted">
                      Ordering is not set up yet. Please check back soon.
                    </p>
                  ) : choosing ? (
                    <div className="space-y-2">
                      <p className="text-center text-sm font-medium text-ink">
                        Where do you want to order?
                      </p>
                      {channels.map((channel) => (
                        <Button
                          key={channel}
                          size="lg"
                          fullWidth
                          variant={channel === "telegram" ? "primary" : "secondary"}
                          onClick={() => order(channel)}
                        >
                          {channel === "telegram" ? (
                            <Send className="size-5" aria-hidden="true" />
                          ) : (
                            <MessageCircle className="size-5" aria-hidden="true" />
                          )}
                          Order on {CHANNEL_LABEL[channel]}
                        </Button>
                      ))}
                      <div className="flex justify-center">
                        <Button
                          variant="ghost"
                          onClick={() => setChoosing(false)}
                        >
                          <ArrowLeft className="size-4" aria-hidden="true" />
                          Back
                        </Button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <Button size="lg" fullWidth onClick={handleGetProduct}>
                        Get Product
                      </Button>
                      <p className="text-center text-xs text-muted">
                        {channels.length > 1
                          ? "Next, choose Telegram or WhatsApp to finish your order."
                          : `You will finish your order on ${CHANNEL_LABEL[channels[0]]}.`}
                      </p>
                      {notice ? (
                        <p
                          role="status"
                          className="rounded-xl border border-success/40 bg-success/10 px-3 py-2 text-center text-xs text-success"
                        >
                          {notice}
                        </p>
                      ) : null}
                      <div className="flex justify-center">
                        <Button variant="ghost" onClick={clear}>
                          Clear cart
                        </Button>
                      </div>
                    </>
                  )}
                </div>
              </>
            )}
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
