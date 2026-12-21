// lib/order-message.ts
import type { ContactMethod, StoreSettings } from "@/lib/types";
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

// Builds the link for the channel the customer picked.
// Returns null when the admin has not set up that channel.
export function buildContactUrl(
  settings: Pick<StoreSettings, "telegramLink" | "whatsappLink">,
  channel: ContactMethod,
  message: string
): string | null {
  if (channel === "whatsapp") {
    const whatsapp = settings.whatsappLink?.trim() ?? "";
    if (whatsapp === "") return null;
    // A bare phone number becomes a wa.me link; anything else is used as given.
    const base = /^\+?\d+$/.test(whatsapp)
      ? `https://wa.me/${whatsapp.replace("+", "")}`
      : whatsapp;
    return withText(base, message);
  }

  const telegram = settings.telegramLink.trim();
  if (telegram === "") return null;
  // Telegram username links may ignore the text prefill, so the cart also
  // copies the message to the clipboard as a backup.
  return withText(telegram, message);
}
