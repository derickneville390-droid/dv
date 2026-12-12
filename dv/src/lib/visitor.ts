// lib/visitor.ts (NEW)

const STORAGE_KEY = "dv_visitor_id";

// Used when localStorage is blocked, so the id stays stable during the page's life.
let memoryId: string | null = null;

function isValidId(value: string | null): value is string {
  return value !== null && /^[A-Za-z0-9_-]{8,64}$/.test(value);
}

function createId(): string {
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
      return crypto.randomUUID();
    }
  } catch {
    // fall through to the manual id
  }
  let id = "";
  while (id.length < 16) {
    id += Math.random().toString(36).slice(2);
  }
  return `${Date.now().toString(36)}-${id}`.replace(/[^A-Za-z0-9_-]/g, "");
}

export function getVisitorId(): string {
  if (memoryId) return memoryId;
  try {
    if (typeof window !== "undefined") {
      const saved = window.localStorage.getItem(STORAGE_KEY);
      if (isValidId(saved)) {
        memoryId = saved;
        return saved;
      }
    }
  } catch {
    // storage blocked, use memory below
  }
  const fresh = createId();
  memoryId = fresh;
  try {
    if (typeof window !== "undefined") window.localStorage.setItem(STORAGE_KEY, fresh);
  } catch {
    // keep the in-memory id
  }
  return fresh;
}

export function getDevice(): "mobile" | "desktop" {
  try {
    if (typeof window !== "undefined" && window.matchMedia("(max-width: 767px)").matches) {
      return "mobile";
    }
  } catch {
    // default below
  }
  return "desktop";
}

export function getReferrer(): string {
  try {
    if (typeof document === "undefined" || typeof window === "undefined") return "";
    const ref = document.referrer;
    if (!ref) return "";
    // Internal navigation is not interesting as a referrer.
    if (new URL(ref).origin === window.location.origin) return "";
    return ref;
  } catch {
    return "";
  }
}