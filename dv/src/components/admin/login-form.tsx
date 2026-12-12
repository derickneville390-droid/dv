// components/admin/login-form.tsx (NEW)
"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { loginAction } from "@/lib/admin/auth-actions";
import { Field, FormMessage, SubmitButton, TextInput } from "@/components/admin/fields";
import type { ActionState } from "@/lib/types";

const initialState: ActionState = { ok: false, message: null };

export function LoginForm() {
  const [state, formAction] = useActionState(loginAction, initialState);
  const [visible, setVisible] = useState(false);

  return (
    <form action={formAction} className="flex flex-col gap-4">
      <Field label="Password" htmlFor="password">
        <div className="relative">
          <TextInput
            id="password"
            name="password"
            type={visible ? "text" : "password"}
            autoComplete="current-password"
            required
            autoFocus
            className="pr-12"
          />
          <button
            type="button"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
            className="absolute right-0 top-0 flex h-12 w-12 items-center justify-center text-muted hover:text-ink"
          >
            {visible ? (
              <EyeOff className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Eye className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </Field>
      <SubmitButton fullWidth pendingText="Signing in...">
        Sign in
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}