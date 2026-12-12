// app/not-found.tsx (NEW)
import Link from "next/link";
import { Compass } from "lucide-react";

export default function NotFound() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-4 bg-vault px-6 text-center">
      <span className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/10 text-gold">
        <Compass className="h-8 w-8" aria-hidden="true" />
      </span>
      <h1 className="font-heading text-2xl font-bold text-ink">
        Page not found
      </h1>
      <p className="text-sm text-muted">That page does not exist.</p>
      <Link
        href="/"
        className="mt-2 inline-flex min-h-12 items-center justify-center rounded-xl bg-gold px-6 font-heading font-semibold text-vault transition-colors hover:bg-gold-dark"
      >
        Back to the store
      </Link>
    </main>
  );
}