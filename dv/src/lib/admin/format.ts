// lib/admin/format.ts (NEW)
const TIME_ZONE = "Africa/Douala";

const dateTimeFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
  hour12: false,
  timeZone: TIME_ZONE,
});

const dateFormat = new Intl.DateTimeFormat("en-GB", {
  day: "2-digit",
  month: "short",
  year: "numeric",
  timeZone: TIME_ZONE,
});

function parse(iso: string): Date | null {
  const date = new Date(iso);
  // Intl throws on invalid dates, so reject them first.
  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDateTime(iso: string): string {
  const date = parse(iso);
  return date ? dateTimeFormat.format(date) : "-";
}

export function formatDate(iso: string): string {
  const date = parse(iso);
  return date ? dateFormat.format(date) : "-";
}

export function referrerHost(referrer: string | null): string {
  if (!referrer || referrer.trim() === "") return "Direct";
  const clean = referrer.trim();
  try {
    const host = new URL(clean).hostname.replace(/^www\./, "");
    if (host) return host;
  } catch {
    // Not a URL, fall through to plain text.
  }
  return clean.slice(0, 40);
}

export function shortId(id: string | null): string {
  return id ? id.slice(0, 8) : "-";
}