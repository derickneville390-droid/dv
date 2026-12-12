"use client";

import { useActionState, useEffect, useState } from "react";
import { Field, FormMessage, SubmitButton, TextInput } from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-field";
import { saveCategoryAction } from "@/lib/admin/categories-actions";
import type { ActionState } from "@/lib/types";

const INITIAL_STATE: ActionState = { ok: false, message: null };

type CategoryFormProps = {
  category?: { id: string; name: string; iconUrl: string | null };
};

export function CategoryForm({ category }: CategoryFormProps) {
  const [state, formAction] = useActionState(saveCategoryAction, INITIAL_STATE);
  const [name, setName] = useState(category?.name ?? "");
  const [imageKey, setImageKey] = useState(0);

  // After a save, clear the image picker. A new category also clears its name.
  useEffect(() => {
    if (!state.ok) return;
    setImageKey((k) => k + 1);
    if (!category) setName("");
  }, [state, category]);

  const prefix = category ? `cat-${category.id}` : "cat-new";

  return (
    <form action={formAction} className="space-y-4">
      {category ? <input type="hidden" name="id" value={category.id} /> : null}

      <Field label="Category name" htmlFor={`${prefix}-name`}>
        <TextInput
          id={`${prefix}-name`}
          name="name"
          required
          maxLength={40}
          value={name}
          onChange={(e) => setName(e.target.value)}
        />
      </Field>

      <ImageField
        key={`${imageKey}-${category?.iconUrl ?? ""}`}
        name="icon"
        removeName={category ? "removeIcon" : undefined}
        label="Icon"
        currentUrl={category?.iconUrl ?? null}
        hint="Optional. Shown in the category row of the store."
        round
      />

      <SubmitButton pendingText="Saving..." fullWidth>
        {category ? "Save category" : "Add category"}
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}