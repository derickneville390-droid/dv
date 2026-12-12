// components/store/banner.tsx (NEW)
import { ShieldCheck } from "lucide-react";
import type { ContactMethod } from "@/lib/types";

export function Banner({ contactMethod }: { contactMethod: ContactMethod }) {
  const channel = contactMethod === "whatsapp" ? "WhatsApp" : "Telegram";

  return (
    <section className="relative overflow-hidden rounded-3xl border border-gold/30 bg-gradient-to-br from-gold/15 via-panel to-panel p-6 shadow-glow">
      <ShieldCheck
        className="absolute -right-4 -top-4 size-32 text-gold/10"
        aria-hidden="true"
      />
      <div className="relative">
        <h1 className="font-heading text-3xl font-bold leading-tight text-ink">
          Shop Smart. <span className="text-gold">Live Better.</span>
        </h1>
        <p className="mt-2 max-w-xs text-sm text-muted">
          Pick your items, then finish your order on {channel}.
        </p>
      </div>
    </section>
  );
}