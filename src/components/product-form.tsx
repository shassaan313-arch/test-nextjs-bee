"use client";

import { useActionState } from "react";
import { saveProduct, type ProductFormState } from "@/app/(portal)/catalogue-actions";
import { keepForm } from "./use-keep-form";

export interface ProductFormValues {
  productId?: string;
  slug: string;
  name: Record<"en" | "de" | "fr", string>;
  description: Record<"en" | "de" | "fr", string>;
  specs: Record<"en" | "de" | "fr", string>;
  type: string;
  extras: string[];
  photo: string;
  layers: string;
  madeToMeasure: boolean;
  badge: string;
  sizes: string;
  retail: Record<"GBP" | "USD" | "EUR", string>;
  trade: Record<"GBP" | "USD" | "EUR", string>;
  tiers: string;
}

const LANGS = [
  ["en", "English"],
  ["de", "German"],
  ["fr", "French"],
] as const;
const CURRENCIES = ["GBP", "USD", "EUR"] as const;

function Text({
  name,
  label,
  state,
  defaultValue,
  hint,
  rows,
  required,
}: {
  name: string;
  label: string;
  state: ProductFormState;
  defaultValue?: string;
  hint?: string;
  rows?: number;
  required?: boolean;
}) {
  const bad = state?.fields?.includes(name) || undefined;
  return (
    <div className="field" data-invalid={bad}>
      <label htmlFor={name}>
        {label}
        {required && <span aria-hidden="true"> *</span>}
      </label>
      {rows ? (
        <textarea id={name} name={name} rows={rows} defaultValue={defaultValue} aria-invalid={bad} />
      ) : (
        <input id={name} name={name} defaultValue={defaultValue} aria-invalid={bad} />
      )}
      {hint && <small className="field-hint">{hint}</small>}
    </div>
  );
}

export function ProductForm({
  values,
  photos,
  isAdmin,
}: {
  values: ProductFormValues;
  photos: { name: string; label: string }[];
  isAdmin: boolean;
}) {
  const [state, action, pending] = useActionState<ProductFormState, FormData>(saveProduct, null);
  const bad = (n: string) => state?.fields?.includes(n) || undefined;

  return (
    <form action={action} onSubmit={keepForm(action)} className="form portal-form" noValidate>
      {values.productId && <input type="hidden" name="productId" value={values.productId} />}
      {state?.error && (
        <p className="form-alert" role="alert">
          {state.error}
        </p>
      )}

      <fieldset>
        <legend>Product</legend>
        <Text
          name="slug"
          label="URL name"
          state={state}
          defaultValue={values.slug}
          required
          hint="Lower-case words joined by hyphens, e.g. ventilated-suit-pro. Used in every market's product URL."
        />
        <div className="field-row">
          <div className="field" data-invalid={bad("type")}>
            <label htmlFor="type">Type *</label>
            <select id="type" name="type" defaultValue={values.type}>
              <option value="">Choose…</option>
              {["suit", "jacket", "smock", "veil", "trousers", "gloves", "kit", "hive", "tools"].map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          </div>
          <div className="field" data-invalid={bad("layers")}>
            <label htmlFor="layers">Protection layers</label>
            <select id="layers" name="layers" defaultValue={values.layers}>
              <option value="">Not protective wear</option>
              <option value="1">1 (single fabric)</option>
              <option value="2">2</option>
              <option value="3">3 (ventilated mesh)</option>
            </select>
          </div>
        </div>
        <div className="check-row">
          {["ventilated", "cotton", "kids"].map((t) => (
            <label key={t} className="check">
              <input type="checkbox" name={`tag_${t}`} defaultChecked={values.extras.includes(t)} /> {t}
            </label>
          ))}
          <label className="check">
            <input type="checkbox" name="madeToMeasure" defaultChecked={values.madeToMeasure} /> Made to measure (buyers enter
            measurements)
          </label>
        </div>
        <div className="field-row">
          <div className="field" data-invalid={bad("photo")}>
            <label htmlFor="photo">Photo *</label>
            <select id="photo" name="photo" defaultValue={values.photo}>
              {photos.map((p) => (
                <option key={p.name} value={p.name}>
                  {p.label}
                </option>
              ))}
            </select>
            <small className="field-hint">Photo upload arrives with file storage; choose the closest library image for now.</small>
          </div>
          <div className="field">
            <label htmlFor="badge">Badge</label>
            <select id="badge" name="badge" defaultValue={values.badge}>
              <option value="">None</option>
              <option value="new">New</option>
              <option value="madeToMeasure">Made to measure</option>
              <option value="beginner">Beginner&apos;s choice</option>
            </select>
          </div>
        </div>
      </fieldset>

      {LANGS.map(([l, label]) => (
        <fieldset key={l}>
          <legend>{label}</legend>
          <Text name={`name_${l}`} label="Name" state={state} defaultValue={values.name[l]} required={l === "en"} />
          <Text
            name={`desc_${l}`}
            label="Description"
            state={state}
            defaultValue={values.description[l]}
            rows={4}
            required={l === "en"}
            hint={l === "en" ? "At least 40 characters. Say what it is made of, who it suits and what makes it different." : "Leave empty to show the English text."}
          />
          <Text
            name={`specs_${l}`}
            label="Key details, one per line"
            state={state}
            defaultValue={values.specs[l]}
            rows={3}
            required={l === "en"}
          />
        </fieldset>
      ))}

      <fieldset>
        <legend>Sizes and stock</legend>
        <Text
          name="sizes"
          label="One size per line with stock"
          state={state}
          defaultValue={values.sizes}
          rows={6}
          required
          hint='For example "M: 20". Made-to-measure products still need sizes (the base pattern); stock is ignored for them.'
        />
      </fieldset>

      <fieldset>
        <legend>Prices</legend>
        <p className="field-hint">Retail prices include VAT where it applies. Trade prices are before VAT.</p>
        <div className="price-grid">
          {CURRENCIES.map((c) => (
            <div key={c} className="price-col">
              <Text name={`retail_${c}`} label={`Retail ${c}`} state={state} defaultValue={values.retail[c]} required />
              <Text name={`trade_${c}`} label={`Trade ${c}`} state={state} defaultValue={values.trade[c]} />
            </div>
          ))}
        </div>
        <Text
          name="tiers"
          label="Trade quantity breaks"
          state={state}
          defaultValue={values.tiers}
          rows={3}
          hint='One per line: "10: 180 / 225 / 210" means from 10 units the unit price is £180 / $225 / €210.'
        />
      </fieldset>

      <div className="form-actions">
        <button type="submit" name="intent" value="draft" className="button button-outline" disabled={pending}>
          Save draft
        </button>
        <button type="submit" name="intent" value="submit" className="button button-dark" disabled={pending}>
          Submit for review
        </button>
        {isAdmin && (
          <button type="submit" name="intent" value="publish" className="button button-honey" disabled={pending}>
            Publish now
          </button>
        )}
      </div>
    </form>
  );
}
