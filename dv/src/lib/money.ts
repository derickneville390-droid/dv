// lib/money.ts (NEW)

// Manual formatting so server and browser print identical text (no locale differences).
export function formatPrice(amount: number): string {
  if (!Number.isFinite(amount)) return "$0.00";

  const negative = amount < 0;
  const cents = Math.round(Math.abs(amount) * 100);
  const dollars = Math.floor(cents / 100);
  const rest = cents % 100;

  const dollarsText = String(dollars).replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const restText = String(rest).padStart(2, "0");

  return `${negative && cents > 0 ? "-" : ""}$${dollarsText}.${restText}`;
}

// Integer cents avoid floating point drift (39.99 + 34.99 must be 74.98).
export function cartTotal(lines: { price: number; qty: number }[]): number {
  const cents = lines.reduce(
    (sum, line) => sum + Math.round(line.price * 100) * line.qty,
    0
  );
  return cents / 100;
}