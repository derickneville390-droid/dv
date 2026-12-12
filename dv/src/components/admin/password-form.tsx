// components/admin/password-form.tsx (NEW)
"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import {
  Field,
  FormMessage,
  SubmitButton,
  TextInput,
} from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { changePasswordAction } from "@/lib/admin/auth-actions";
import type { ActionState } from "@/lib/types";

const INITIAL_STATE: ActionState = { ok: false, message: null };

export function PasswordForm() {
  const [state, formAction] = useActionState(
    changePasswordAction,
    INITIAL_STATE,
  );
  const [show, setShow] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);

  // Clear the fields after a successful change so no password stays on screen.
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  const inputType = show ? "text" : "password";

  return (
    <form ref={formRef} action={formAction} className="space-y-4">
      <div className="space-y-4 rounded-2xl border border-line bg-panel p-4">
        <Field label="Current password" htmlFor="current">
          <TextInput
            id="current"
            name="current"
            type={inputType}
            autoComplete="current-password"
            required
          />
        </Field>

        <Field
          label="New password"
          htmlFor="next"
          hint="At least 8 characters."
        >
          <TextInput
            id="next"
            name="next"
            type={inputType}
            autoComplete="new-password"
            minLength={8}
            required
          />
        </Field>

        <Field label="Confirm new password" htmlFor="confirm">
          <TextInput
            id="confirm"
            name="confirm"
            type={inputType}
            autoComplete="new-password"
            required
          />
        </Field>

        <Button
          type="button"
          variant="ghost"
          aria-pressed={show}
          onClick={() => setShow((value) => !value)}
        >
          {show ? (
            <EyeOff className="h-5 w-5" aria-hidden="true" />
          ) : (
            <Eye className="h-5 w-5" aria-hidden="true" />
          )}
          {show ? "Hide passwords" : "Show passwords"}
        </Button>
      </div>

      <SubmitButton pendingText="Changing..." fullWidth>
        Change password
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}