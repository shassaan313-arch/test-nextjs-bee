"use client";

import Link from "next/link";
import { useActionState } from "react";
import { applyForTrade, register, signIn, type FormState } from "@/app/[market]/account/actions";
import type { FormStrings as AccountStrings } from "@/lib/i18n-account";
import { keepForm } from "./use-keep-form";

type Props = { t: AccountStrings; market: string; next?: string };

export function Field({
  name,
  label,
  type = "text",
  state,
  hint,
  autoComplete,
  required = true,
  defaultValue,
  min,
  max,
  step,
  inputMode,
}: {
  name: string;
  label: string;
  type?: string;
  state: { fields?: string[] } | null;
  hint?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string | number;
  min?: number;
  max?: number;
  step?: number | string;
  inputMode?: "numeric" | "decimal" | "text" | "email" | "tel";
}) {
  const bad = state?.fields?.includes(name);
  const hintId = hint ? `${name}-hint` : undefined;
  return (
    <div className="field" data-invalid={bad || undefined}>
      <label htmlFor={name}>{label}</label>
      <input
        id={name}
        name={name}
        type={type}
        required={required}
        autoComplete={autoComplete}
        aria-invalid={bad || undefined}
        aria-describedby={hintId}
        defaultValue={defaultValue}
        min={min}
        max={max}
        step={step}
        inputMode={inputMode}
      />
      {hint && (
        <small id={hintId} className="field-hint">
          {hint}
        </small>
      )}
    </div>
  );
}

function Alert({ t, state }: { t: AccountStrings; state: FormState }) {
  if (!state?.error) return null;
  return (
    <p className="form-alert" role="alert">
      {t.errors[state.error]}
    </p>
  );
}

function Hidden({ market, next }: { market: string; next?: string }) {
  return (
    <>
      <input type="hidden" name="market" value={market} />
      {next && <input type="hidden" name="next" value={next} />}
    </>
  );
}

export function LoginForm({ t, market, next }: Props) {
  const [state, action, pending] = useActionState(signIn, null);
  return (
    <form action={action} onSubmit={keepForm(action)} className="form" noValidate>
      <Hidden market={market} next={next} />
      <Alert t={t} state={state} />
      <Field name="email" label={t.email} type="email" state={state} autoComplete="email" />
      <Field name="password" label={t.password} type="password" state={state} autoComplete="current-password" />
      <button type="submit" className="button button-dark button-lg" disabled={pending}>
        {t.login}
      </button>
      <p className="form-switch">
        {t.noAccount}{" "}
        <Link href={`/${market}/account/register/${next ? `?next=${encodeURIComponent(next)}` : ""}`}>
          {t.register}
        </Link>
      </p>
    </form>
  );
}

export function RegisterForm({ t, market, next }: Props) {
  const [state, action, pending] = useActionState(register, null);
  return (
    <form action={action} onSubmit={keepForm(action)} className="form" noValidate>
      <Hidden market={market} next={next} />
      <Alert t={t} state={state} />
      <Field name="name" label={t.name} state={state} autoComplete="name" />
      <Field name="email" label={t.email} type="email" state={state} autoComplete="email" />
      <Field
        name="password"
        label={t.password}
        type="password"
        state={state}
        hint={t.passwordHint}
        autoComplete="new-password"
      />
      <button type="submit" className="button button-dark button-lg" disabled={pending}>
        {t.register}
      </button>
      <p className="form-switch">
        {t.haveAccount} <Link href={`/${market}/account/login/`}>{t.login}</Link>
      </p>
    </form>
  );
}

export function TradeForm({ t, market, signedIn }: Props & { signedIn: boolean }) {
  const [state, action, pending] = useActionState(applyForTrade, null);
  if (state?.done) {
    return (
      <div className="form-success" role="status">
        <p>{t.applicationSent}</p>
        <Link href={`/${market}/account/`} className="button button-dark">
          {t.accountTitle}
        </Link>
      </div>
    );
  }
  return (
    <form action={action} onSubmit={keepForm(action)} className="form form-wide" noValidate>
      <Hidden market={market} />
      <Alert t={t} state={state} />
      {!signedIn && (
        <fieldset>
          <legend>{t.register}</legend>
          <Field name="name" label={t.name} state={state} autoComplete="name" />
          <Field name="email" label={t.email} type="email" state={state} autoComplete="email" />
          <Field
            name="password"
            label={t.password}
            type="password"
            state={state}
            hint={t.passwordHint}
            autoComplete="new-password"
          />
        </fieldset>
      )}
      <fieldset>
        <legend>{t.tradeTitle}</legend>
        <Field name="companyName" label={t.companyName} state={state} autoComplete="organization" />
        <div className="field-row">
          <Field name="registration" label={t.registration} state={state} required={false} />
          <Field name="taxNumber" label={t.taxNumber} state={state} required={false} />
        </div>
        <div className="field-row">
          <Field name="website" label={t.website} type="url" state={state} required={false} autoComplete="url" />
          <Field name="phone" label={t.phone} type="tel" state={state} autoComplete="tel" />
        </div>
        <Field name="address1" label={t.address1} state={state} autoComplete="address-line1" />
        <div className="field-row">
          <Field name="city" label={t.city} state={state} autoComplete="address-level2" />
          <Field name="postcode" label={t.postcode} state={state} autoComplete="postal-code" />
        </div>
      </fieldset>
      <button type="submit" className="button button-dark button-lg" disabled={pending}>
        {t.submitApplication}
      </button>
    </form>
  );
}
