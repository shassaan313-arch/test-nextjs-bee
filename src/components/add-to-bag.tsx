"use client";

import Link from "next/link";
import { useActionState, useEffect, useState } from "react";
import { addToCart, type AddState } from "@/app/[market]/cart/actions";

export interface AddToBagText {
  size: string;
  chooseSize: string;
  quantity: string;
  addToBag: string;
  adding: string;
  added: string;
  viewBag: string;
  outOfStock: string;
  lowStock: string;
  measurementsTitle: string;
  measurementsHelp: string;
  measurements: Record<string, string>;
  errors: { size: string; measurements: string; stock: string; generic: string };
}

interface Props {
  market: string;
  variants: { id: string; size: string | null; stock: number }[];
  madeToMeasure: boolean;
  measurementKeys: readonly string[];
  bagHref: string;
  t: AddToBagText;
}

export function AddToBag({ market, variants, madeToMeasure, measurementKeys, bagHref, t }: Props) {
  const [state, action, pending] = useActionState<AddState, FormData>(addToCart, null);
  const single = variants.length === 1;
  const [variantId, setVariantId] = useState(single ? variants[0].id : "");
  // Kept in state: React resets the form after each submit, and a failed attempt must not wipe what was typed.
  const [sizes, setSizes] = useState<Record<string, string>>({});
  const [qty, setQty] = useState("1");
  const chosen = variants.find((v) => v.id === variantId);
  const soldOut = !madeToMeasure && chosen ? chosen.stock <= 0 : false;

  useEffect(() => {
    if (state?.ok) window.dispatchEvent(new CustomEvent("cart:changed", { detail: state.count }));
  }, [state]);

  const bad = (name: string) => state?.fields?.includes(name) || undefined;

  return (
    <form action={action} className="add-to-bag" noValidate>
      <input type="hidden" name="market" value={market} />
      {state?.error && (
        <p className="form-alert" role="alert">
          {t.errors[state.error]}
        </p>
      )}

      {!single && (
        <fieldset className="size-picker" data-invalid={bad("variantId")}>
          <legend>
            {t.size}
            {!variantId && <span className="muted"> · {t.chooseSize}</span>}
          </legend>
          <div className="size-options">
            {variants.map((v) => {
              const out = !madeToMeasure && v.stock <= 0;
              return (
                <label key={v.id} className="size-option" data-out={out || undefined}>
                  <input
                    type="radio"
                    name="size-choice"
                    value={v.id}
                    checked={variantId === v.id}
                    onChange={() => setVariantId(v.id)}
                    disabled={out}
                  />
                  <span>{v.size ?? "–"}</span>
                </label>
              );
            })}
          </div>
          {chosen && !madeToMeasure && chosen.stock > 0 && chosen.stock <= 5 && (
            <p className="stock-note">{t.lowStock.replace("{n}", String(chosen.stock))}</p>
          )}
        </fieldset>
      )}
      <input type="hidden" name="variantId" value={variantId} />

      {madeToMeasure && (
        <fieldset className="measure-fields">
          <legend>{t.measurementsTitle}</legend>
          <p className="field-hint">{t.measurementsHelp}</p>
          <div className="measure-grid">
            {measurementKeys.map((k) => (
              <div className="field" key={k} data-invalid={bad(`m_${k}`)}>
                <label htmlFor={`m_${k}`}>{t.measurements[k]}</label>
                <input
                  id={`m_${k}`}
                  name={`m_${k}`}
                  type="number"
                  inputMode="decimal"
                  min={20}
                  max={250}
                  step="0.5"
                  required
                  aria-invalid={bad(`m_${k}`)}
                  value={sizes[k] ?? ""}
                  onChange={(e) => setSizes((s) => ({ ...s, [k]: e.target.value }))}
                />
              </div>
            ))}
          </div>
        </fieldset>
      )}

      <div className="buy-row">
        <div className="field qty-field">
          <label htmlFor="qty">{t.quantity}</label>
          <input id="qty" name="qty" type="number" min={1} max={500} value={qty} onChange={(e) => setQty(e.target.value)} inputMode="numeric" />
        </div>
        <button type="submit" className="button button-honey button-lg buy-button" disabled={pending || soldOut}>
          {soldOut ? t.outOfStock : pending ? t.adding : t.addToBag}
        </button>
      </div>

      <div aria-live="polite">
        {state?.ok && (
          <p className="form-success-inline">
            {t.added} <Link href={bagHref}>{t.viewBag}</Link>
          </p>
        )}
      </div>
    </form>
  );
}
