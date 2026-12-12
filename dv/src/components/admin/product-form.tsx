// components/admin/product-form.tsx (NEW)
"use client";

import { useActionState } from "react";
import Link from "next/link";
import {
  Field,
  FormMessage,
  SelectInput,
  SubmitButton,
  TextArea,
  TextInput,
} from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-field";
import { saveProductAction } from "@/lib/admin/products-actions";
import type { ActionState, Product } from "@/lib/types";

type ProductFormProps = {
  product?: Pick<
    Product,
    | "id"
    | "name"
    | "description"
    | "price"
    | "oldPrice"
    | "categoryId"
    | "badge"
    | "rating"
    | "ratingCount"
    | "isTrending"
    | "imageUrl"
  > & { isActive: boolean };
  categories: { id: string; name: string }[];
};

const initialState: ActionState = { ok: false, message: null };

const checkboxRow =
  "flex min-h-12 cursor-pointer items-center gap-3 rounded-xl border border-line bg-panel-2 px-4 text-ink";

export function ProductForm({ product, categories }: ProductFormProps) {
  const [state, formAction] = useActionState(saveProductAction, initialState);

  return (
    <form action={formAction} className="space-y-4 rounded-2xl border border-line bg-panel p-4">
      {product ? <input type="hidden" name="id" value={product.id} /> : null}

      <ImageField
        name="image"
        removeName="removeImage"
        label="Product image"
        currentUrl={product?.imageUrl ?? null}
      />

      <Field label="Name" htmlFor="name">
        <TextInput
          id="name"
          name="name"
          required
          maxLength={120}
          defaultValue={product?.name ?? ""}
        />
      </Field>

      <Field label="Category" htmlFor="categoryId">
        <SelectInput id="categoryId" name="categoryId" defaultValue={product?.categoryId ?? ""}>
          <option value="">No category</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.name}
            </option>
          ))}
        </SelectInput>
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field label="Price ($)" htmlFor="price">
          <TextInput
            id="price"
            name="price"
            required
            inputMode="decimal"
            placeholder="39.99"
            defaultValue={product ? product.price.toFixed(2) : ""}
          />
        </Field>
        <Field
          label="Old price ($)"
          htmlFor="oldPrice"
          hint="Optional. Shows as a crossed-out price."
        >
          <TextInput
            id="oldPrice"
            name="oldPrice"
            inputMode="decimal"
            placeholder="49.99"
            defaultValue={product && product.oldPrice !== null ? product.oldPrice.toFixed(2) : ""}
          />
        </Field>
      </div>

      <Field label="Badge" htmlFor="badge" hint="Optional, for example -20% or New">
        <TextInput id="badge" name="badge" maxLength={20} defaultValue={product?.badge ?? ""} />
      </Field>

      <Field label="Description" htmlFor="description">
        <TextArea
          id="description"
          name="description"
          rows={4}
          maxLength={2000}
          defaultValue={product?.description ?? ""}
        />
      </Field>

      <div className="grid grid-cols-2 gap-3">
        <Field
          label="Rating (0 to 5)"
          htmlFor="rating"
          hint="Optional. Shown on the product card."
        >
          <TextInput
            id="rating"
            name="rating"
            inputMode="decimal"
            placeholder="4.5"
            defaultValue={product ? String(product.rating) : ""}
          />
        </Field>
        <Field label="Rating count" htmlFor="ratingCount">
          <TextInput
            id="ratingCount"
            name="ratingCount"
            inputMode="numeric"
            placeholder="120"
            defaultValue={product ? String(product.ratingCount) : ""}
          />
        </Field>
      </div>

      <div className="space-y-3">
        <label className={checkboxRow}>
          <input
            type="checkbox"
            name="isActive"
            defaultChecked={product ? product.isActive : true}
            className="size-5 accent-gold"
          />
          <span>Show in store</span>
        </label>
        <label className={checkboxRow}>
          <input
            type="checkbox"
            name="isTrending"
            defaultChecked={product ? product.isTrending : false}
            className="size-5 accent-gold"
          />
          <span>Trending (shown on the home page)</span>
        </label>
      </div>

      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <div className="w-full sm:w-auto">
          <SubmitButton pendingText="Saving..." fullWidth>
            {product ? "Save changes" : "Add product"}
          </SubmitButton>
        </div>
        <Link
          href="/admin/products"
          className="inline-flex min-h-12 items-center justify-center rounded-xl border border-line bg-panel-2 px-4 font-heading font-semibold text-ink hover:border-gold"
        >
          Cancel
        </Link>
      </div>

      <FormMessage state={state} />
    </form>
  );
}