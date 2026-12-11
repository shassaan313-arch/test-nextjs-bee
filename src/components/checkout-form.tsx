"use client";

import { useActionState, useState } from "react";
import { placeOrder, type CheckoutState } from "@/app/[market]/checkout/actions";
import { Field } from "./account-forms";
import { keepForm } from "./use-keep-form";

export interface CheckoutText {
  contact: string;
  email: string;
  shipTo: string;
  fullName: string;
  line1: string;
  line2: string;
  city: string;
  region: string;
  postcode: string;
  country: string;
  phone: string;
  payment: string;
  payCard: string;
  payCardHelp: string;
  payInvoice: string;
  payInvoiceHelp: string;
  poRef: string;
  notes: string;
  placeOrder: string;
  placing: string;
  errors: Record<NonNullable<NonNullable<CheckoutState>["error"]>, string>;
}

export function CheckoutForm({
  t,
  market,
  countryName,
  defaults,
  invoice,
}: {
  t: CheckoutText;
  market: string;
  countryName: string;
  defaults: { email?: string; name?: string };
  invoice: { days: number; company: string } | null;
}) {
  const [state, action, pending] = useActionState<CheckoutState, FormData>(placeOrder, null);
  const [payment, setPayment] = useState<"card" | "invoice">(invoice ? "invoice" : "card");

  return (
    <form action={action} onSubmit={keepForm(action)} className="form form-wide checkout-form" noValidate>
      <input type="hidden" name="market" value={market} />
      {state?.error && (
        <p className="form-alert" role="alert">
          {t.errors[state.error]}
        </p>
      )}

      <fieldset>
        <legend>{t.contact}</legend>
        <Field name="email" label={t.email} type="email" state={state} autoComplete="email" defaultValue={defaults.email} />
      </fieldset>

      <fieldset>
        <legend>{t.shipTo}</legend>
        <Field name="fullName" label={t.fullName} state={state} autoComplete="name" defaultValue={defaults.name} />
        <Field name="line1" label={t.line1} state={state} autoComplete="address-line1" />
        <Field name="line2" label={t.line2} state={state} autoComplete="address-line2" required={false} />
        <div className="field-row">
          <Field name="city" label={t.city} state={state} autoComplete="address-level2" />
          <Field name="postcode" label={t.postcode} state={state} autoComplete="postal-code" />
        </div>
        <div className="field-row">
          <Field name="region" label={t.region} state={state} autoComplete="address-level1" required={false} />
          <div className="field">
            <span className="field-label">{t.country}</span>
            <p className="field-static">{countryName}</p>
          </div>
        </div>
        <Field name="phone" label={t.phone} type="tel" state={state} autoComplete="tel" />
        <Field name="notes" label={t.notes} state={state} required={false} />
      </fieldset>

      <fieldset data-invalid={state?.fields?.includes("payment") || undefined}>
        <legend>{t.payment}</legend>
        <div className="pay-options">
          {invoice && (
            <label className="pay-option">
              <input
                type="radio"
                name="payment"
                value="invoice"
                checked={payment === "invoice"}
                onChange={() => setPayment("invoice")}
              />
              <span>
                <strong>{t.payInvoice.replace("{days}", String(invoice.days))}</strong>
                <small>{t.payInvoiceHelp.replace("{company}", invoice.company)}</small>
              </span>
            </label>
          )}
          <label className="pay-option">
            <input type="radio" name="payment" value="card" checked={payment === "card"} onChange={() => setPayment("card")} />
            <span>
              <strong>{t.payCard}</strong>
              <small>{t.payCardHelp}</small>
            </span>
          </label>
        </div>
        {invoice && payment === "invoice" && <Field name="poRef" label={t.poRef} state={state} required={false} />}
      </fieldset>

      <button type="submit" className="button button-honey button-lg button-block" disabled={pending}>
        {pending ? t.placing : t.placeOrder}
      </button>
    </form>
  );
}
