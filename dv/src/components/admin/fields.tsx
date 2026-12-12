// components/admin/fields.tsx (NEW)
"use client";

import type { ComponentProps, ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/types";

const INPUT_CLASS =
  "min-h-12 w-full rounded-xl border border-line bg-panel-2 px-3 text-base text-ink placeholder:text-muted focus:border-gold";

const TEXTAREA_CLASS =
  "min-h-28 w-full rounded-xl border border-line bg-panel-2 px-3 py-3 text-base text-ink placeholder:text-muted focus:border-gold";

function join(base: string, extra?: string): string {
  return extra ? `${base} ${extra}` : base;
}

export function Field({
  label,
  htmlFor,
  hint,
  children,
}: {
  label: string;
  htmlFor: string;
  hint?: string;
  children: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-1.5">
      <label htmlFor={htmlFor} className="text-sm font-medium text-ink">
        {label}
      </label>
      {children}
      {hint ? <p className="text-xs text-muted">{hint}</p> : null}
    </div>
  );
}

export function TextInput({ className, ...props }: ComponentProps<"input">) {
  return <input {...props} className={join(INPUT_CLASS, className)} />;
}

export function TextArea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea {...props} className={join(TEXTAREA_CLASS, className)} />;
}

export function SelectInput({ className, ...props }: ComponentProps<"select">) {
  return <select {...props} className={join(INPUT_CLASS, className)} />;
}

export function SubmitButton({
  children,
  pendingText = "Saving...",
  variant = "primary",
  fullWidth,
}: {
  children: ReactNode;
  pendingText?: string;
  variant?: "primary" | "secondary" | "danger";
  fullWidth?: boolean;
}) {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" variant={variant} loading={pending} fullWidth={fullWidth}>
      {pending ? pendingText : children}
    </Button>
  );
}

export function FormMessage({ state }: { state: ActionState }) {
  if (state.message === null) return null;
  if (state.ok) {
    return (
      <div
        role="status"
        className="rounded-xl border border-success/40 bg-success/10 px-3 py-2 text-sm text-success"
      >
        {state.message}
      </div>
    );
  }
  return (
    <div
      role="alert"
      className="rounded-xl border border-danger/40 bg-danger/10 px-3 py-2 text-sm text-danger"
    >
      {state.message}
    </div>
  );
}