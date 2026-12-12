"use client";

import { useActionState, useState } from "react";
import {
  Field,
  FormMessage,
  SubmitButton,
  TextInput,
} from "@/components/admin/fields";
import { ImageField } from "@/components/admin/image-field";
import { saveSettingsAction } from "@/lib/admin/settings-actions";
import type { ActionState, ContactMethod, StoreSettings } from "@/lib/types";

const INITIAL_STATE: ActionState = { ok: false, message: null };

const METHODS: { value: ContactMethod; label: string }[] = [
  { value: "telegram", label: "Telegram" },
  { value: "whatsapp", label: "WhatsApp" },
];

// Fields are controlled so React's automatic form reset after an action
// never wipes what the admin typed when a save fails.
function SettingsFields({ settings }: { settings: StoreSettings }) {
  const [storeName, setStoreName] = useState(settings.storeName);
  const [method, setMethod] = useState<ContactMethod>(settings.contactMethod);
  const [telegram, setTelegram] = useState(settings.telegramLink);
  const [whatsapp, setWhatsapp] = useState(settings.whatsappLink ?? "");

  return (
    <div className="space-y-4">
      <div className="space-y-4 rounded-2xl border border-line bg-panel p-4">
        <Field label="Store name" htmlFor="storeName">
          <TextInput
            id="storeName"
            name="storeName"
            required
            maxLength={40}
            value={storeName}
            onChange={(e) => setStoreName(e.target.value)}
          />
        </Field>
      </div>

      <ImageField
        name="logo"
        removeName="removeLogo"
        label="Store logo"
        currentUrl={settings.logoUrl}
        hint="Optional. JPG, PNG, WEBP or GIF, up to 3 MB."
      />

      <div className="space-y-4 rounded-2xl border border-line bg-panel p-4">
        <fieldset className="space-y-2">
          <legend className="text-sm font-medium text-ink">
            Send orders to
          </legend>
          <input type="hidden" name="contactMethod" value={method} />
          <div
            role="radiogroup"
            aria-label="Send orders to"
            className="grid grid-cols-2 gap-2 rounded-xl border border-line bg-panel-2 p-1"
          >
            {METHODS.map((item) => {
              const active = method === item.value;
              return (
                <button
                  key={item.value}
                  type="button"
                  role="radio"
                  aria-checked={active}
                  onClick={() => setMethod(item.value)}
                  className={`min-h-11 rounded-lg px-4 text-sm font-semibold transition-colors ${
                    active ? "bg-gold text-vault" : "text-muted hover:text-ink"
                  }`}
                >
                  {item.label}
                </button>
              );
            })}
          </div>
        </fieldset>

        <Field
          label="Telegram link"
          htmlFor="telegramLink"
          hint="Must start with https://, for example https://t.me/yourname."
        >
          <TextInput
            id="telegramLink"
            name="telegramLink"
            type="url"
            inputMode="url"
            required
            placeholder="https://t.me/yourname"
            value={telegram}
            onChange={(e) => setTelegram(e.target.value)}
          />
        </Field>

        <Field
          label="WhatsApp number or link"
          htmlFor="whatsappLink"
          hint="Number with country code, for example +237670000000, or a full https:// link. Required if you send orders to WhatsApp."
        >
          <TextInput
            id="whatsappLink"
            name="whatsappLink"
            inputMode="tel"
            autoComplete="off"
            placeholder="+237670000000"
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
          />
        </Field>
      </div>
    </div>
  );
}

export function SettingsForm({ settings }: { settings: StoreSettings }) {
  const [state, formAction] = useActionState(saveSettingsAction, INITIAL_STATE);

  // After a successful save the page refreshes with new data; changing the key
  // remounts the fields so the logo preview and file input start clean.
  const fieldsKey = [
    settings.storeName,
    settings.logoUrl ?? "",
    settings.contactMethod,
    settings.telegramLink,
    settings.whatsappLink ?? "",
  ].join("|");

  return (
    <form action={formAction} className="space-y-4">
      <SettingsFields key={fieldsKey} settings={settings} />
      <SubmitButton pendingText="Saving..." fullWidth>
        Save settings
      </SubmitButton>
      <FormMessage state={state} />
    </form>
  );
}