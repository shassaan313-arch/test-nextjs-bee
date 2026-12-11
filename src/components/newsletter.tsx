"use client";

import { useState } from "react";
import type { Lang } from "@/lib/markets";
import { Photo } from "./photo";

/**
 * Newsletter form. There is no email provider yet, so submitting only shows
 * a message and stores nothing. Connect a provider before launch.
 */
export function Newsletter({
  title,
  text,
  label,
  button,
  done,
  lang,
}: {
  title: string;
  text: string;
  label: string;
  button: string;
  done: string;
  lang: Lang;
}) {
  const [sent, setSent] = useState(false);

  return (
    <section className="newsletter">
      <Photo name="honeycomb" lang={lang} sizes="100vw" decorative className="newsletter-photo" />
      <div className="container newsletter-inner">
        <div>
          <h2>{title}</h2>
          <p>{text}</p>
        </div>
        {sent ? (
          <p className="newsletter-done" role="status">
            {done}
          </p>
        ) : (
          <form
            className="newsletter-form"
            onSubmit={(e) => {
              e.preventDefault();
              setSent(true);
            }}
          >
            <label className="visually-hidden" htmlFor="newsletter-email">
              {label}
            </label>
            <input
              id="newsletter-email"
              type="email"
              required
              autoComplete="email"
              placeholder={label}
            />
            <button type="submit" className="button button-honey">
              {button}
            </button>
          </form>
        )}
      </div>
    </section>
  );
}
