// components/admin/confirm-button.tsx (NEW)
"use client";

import { useEffect, useId, useRef, useState, useTransition } from "react";
import { Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import type { ActionState } from "@/lib/types";

type ConfirmButtonProps = {
  onConfirm: () => Promise<ActionState>;
  title: string;
  text: string;
  confirmLabel?: string;
  ariaLabel: string;
  label?: string;
};

export function ConfirmButton({
  onConfirm,
  title,
  text,
  confirmLabel = "Delete",
  ariaLabel,
  label,
}: ConfirmButtonProps) {
  const [open, setOpen] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();

  const titleId = useId();
  const textId = useId();
  const triggerRef = useRef<HTMLButtonElement>(null);
  const actionsRef = useRef<HTMLDivElement>(null);

  // Cancel is the safe default, so it gets focus when the dialog opens.
  useEffect(() => {
    if (!open) return;
    actionsRef.current?.querySelector("button")?.focus();
  }, [open]);

  // Escape closes the dialog, except while the delete is running.
  useEffect(() => {
    if (!open) return;

    function handleKey(event: KeyboardEvent) {
      if (event.key === "Escape" && !pending) {
        setOpen(false);
      }
    }

    document.addEventListener("keydown", handleKey);
    return () => document.removeEventListener("keydown", handleKey);
  }, [open, pending]);

  function openDialog() {
    setError(null);
    setOpen(true);
  }

  function closeDialog() {
    if (pending) return;
    setOpen(false);
    triggerRef.current?.focus();
  }

  function confirm() {
    startTransition(async () => {
      try {
        const result = await onConfirm();
        if (result.ok) {
          setOpen(false);
        } else {
          setError(result.message ?? "Something went wrong. Please try again.");
        }
      } catch (caught) {
        console.error("[confirm-button] action failed:", caught);
        setError("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        aria-label={ariaLabel}
        onClick={openDialog}
        className="inline-flex min-h-11 min-w-11 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold text-danger transition hover:bg-panel-2 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-danger"
      >
        <Trash2 className="h-5 w-5" aria-hidden="true" />
        {label ? <span>{label}</span> : null}
      </button>

      {open ? (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/70 p-4"
          onClick={(event) => {
            if (event.target === event.currentTarget) closeDialog();
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby={titleId}
            aria-describedby={textId}
            className="w-full max-w-sm rounded-2xl border border-line bg-panel p-5 shadow-glow"
          >
            <h2 id={titleId} className="font-heading text-lg font-bold text-ink">
              {title}
            </h2>
            <p id={textId} className="mt-2 text-sm text-muted">
              {text}
            </p>

            {error ? (
              <p role="alert" className="mt-3 text-sm text-danger">
                {error}
              </p>
            ) : null}

            <div ref={actionsRef} className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
              <Button variant="secondary" onClick={closeDialog} disabled={pending}>
                Cancel
              </Button>
              <Button variant="danger" onClick={confirm} loading={pending}>
                {confirmLabel}
              </Button>
            </div>
          </div>
        </div>
      ) : null}
    </>
  );
}