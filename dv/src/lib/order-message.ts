// lib/order-message.ts (NEW)
import type { StoreSettings } from "@/lib/types";
import { cartTotal, formatPrice } from "@/lib/money";

export function buildOrderMessage(
  storeName: string,
  lines: { name: string; price: number; qty: number }[]
): string {
  const rows = lines.map((line) => {
    if (line.qty > 1) {
      const lineTotal = cartTotal([{ price: line.price, qty: line.qty }]);
      return `• ${line.name} x${line.qty}: ${formatPrice(lineTotal)}`;
    }
    return `• ${line.name}: ${formatPrice(line.price)}`;
  });

  return [
    `Hello ${storeName}! I want to order:`,
    ...rows,
    `Total: ${formatPrice(cartTotal(lines))}`,
  ].join("\n");
}

// Adds the message as a "text" parameter, respecting any existing query string.
function withText(link: string, message: string): string {
  const separator = link.includes("?") ? "&" : "?";
  return `${link}${separator}text=${encodeURIComponent(message)}`;
}

export function buildContactUrl(
  settings: Pick<StoreSettings, "contactMethod" | "telegramLink" | "whatsappLink">,
  message: string
): string {
  const whatsapp = settings.whatsappLink?.trim() ?? "";

  if (settings.contactMethod === "whatsapp" && whatsapp !== "") {
    // A bare phone number becomes a wa.me link; anything else is used as given.
    const base = /^\+?\d+$/.test(whatsapp)
      ? `https://wa.me/${whatsapp.replace("+", "")}`
      : whatsapp;
    return withText(base, message);
  }

  // VERIFY: Telegram username links (t.me/name) may ignore the text prefill on some clients.
  return withText(settings.telegramLink.trim(), message);
}