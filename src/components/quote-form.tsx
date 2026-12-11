"use client";

import Link from "next/link";
import { useActionState, useState } from "react";
import { requestQuote, type QuoteFormState } from "@/lib/quote-actions";
import { Field } from "./account-forms";
import { keepForm } from "./use-keep-form";

export interface QuoteText {
  fullName: string;
  email: string;
  organisation: string;
  quoteMessage: string;
  quoteMessageHint: string;
  quoteLines: string;
  quoteItem: string;
  quoteQty: string;
  addLine: string;
  sendQuote: string;
  quoteSent: string;
  quotesTitle: string;
  invalid: string;
  generic: string;
  other: string;
}

export function QuoteForm({
  t,
  market,
  products,
  initialProduct,
  defaults,
  signedIn,
}: {
  t: QuoteText;
  market: string;
  products: { id: string; name: string }[];
  initialProduct?: string;
  defaults: { name?: string; email?: string; organisation?: string };
  signedIn: boolean;
}) {
  const [state, action, pending] = useActionState<QuoteFormState, FormData>(requestQuote, null);
  const [rows, setRows] = useState(initialProduct ? 1 : 2);

  if (state?.number != null && !state.error) {
    return (
      <div className="form-success" role="status">
        <p>{t.quoteSent.replace("{n}", String(state.number))}</p>
        {signedIn && (
          <Link href={`/${market}/account/quotes/`} className="button button-dark">
            {t.quotesTitle}
          </Link>
        )}
      </div>
    );
  }

  return (
    <form action={action} onSubmit={keepForm(action)} className="form form-wide" noValidate>
      <input type="hidden" name="market" value={market} />
      <div className="visually-hidden" aria-hidden="true">
        <label htmlFor="website">Leave empty</label>
        <input id="website" name="website" tabIndex={-1} autoComplete="off" />
      </div>
      {state?.error && (
        <p className="form-alert" role="alert">
          {state.error === "invalid" ? t.invalid : t.generic}
        </p>
      )}
      <div className="field-row">
        <Field name="contactName" label={t.fullName} state={state} autoComplete="name" defaultValue={defaults.name} />
        <Field name="contactEmail" label={t.email} type="email" state={state} autoComplete="email" defaultValue={defaults.email} />
      </div>
      <Field name="organisation" label={t.organisation} state={state} required={false} autoComplete="organization" defaultValue={defaults.organisation} />

      <fieldset>
        <legend>{t.quoteLines}</legend>
        {Array.from({ length: rows }, (_, i) => (
          <div className="field-row quote-line" key={i}>
            <div className="field">
              <label htmlFor={`item_${i}`}>{t.quoteItem}</label>
              <select id={`item_${i}`} name={`item_${i}`} defaultValue={i === 0 && initialProduct ? `product:${initialProduct}` : ""}>
                <option value="">–</option>
                {products.map((p) => (
                  <option key={p.id} value={`product:${p.id}`}>
                    {p.name}
                  </option>
                ))}
                <option value={t.other}>{t.other}</option>
              </select>
            </div>
            <Field name={`qty_${i}`} label={t.quoteQty} type="number" state={state} required={false} min={1} max={100000} defaultValue={i === 0 && initialProduct ? 10 : undefined} inputMode="numeric" />
          </div>
        ))}
        {rows < 8 && (
          <button type="button" className="link-button" onClick={() => setRows((n) => n + 1)}>
            + {t.addLine}
          </button>
        )}
      </fieldset>

      <div className="field" data-invalid={state?.fields?.includes("message") || undefined}>
        <label htmlFor="message">{t.quoteMessage}</label>
        <textarea id="message" name="message" rows={5} required aria-describedby="message-hint" />
        <small id="message-hint" className="field-hint">
          {t.quoteMessageHint}
        </small>
      </div>

      <button type="submit" className="button button-dark button-lg" disabled={pending}>
        {t.sendQuote}
      </button>
    </form>
  );
}
