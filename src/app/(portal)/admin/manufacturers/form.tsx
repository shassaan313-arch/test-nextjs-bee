"use client";

import { useActionState } from "react";
import { MARKET_CODES, MARKETS } from "@/lib/markets";
import { createManufacturer } from "../actions";

export function ManufacturerForm() {
  const [state, action, pending] = useActionState(createManufacturer, null);
  return (
    <form action={action} className="form form-inline-grid">
      {state?.error && (
        <p className="form-alert" role="alert">
          {state.error}
        </p>
      )}
      {state?.done && (
        <p className="form-ok" role="status">
          Manufacturer added.
        </p>
      )}
      <div className="field">
        <label htmlFor="m-name">Company name</label>
        <input id="m-name" name="name" required />
      </div>
      <div className="field">
        <label htmlFor="m-email">Login email</label>
        <input id="m-email" name="email" type="email" required />
      </div>
      <div className="field">
        <label htmlFor="m-market">Market</label>
        <select id="m-market" name="market" defaultValue="en-gb">
          {MARKET_CODES.map((m) => (
            <option key={m} value={m}>
              {MARKETS[m].name}
            </option>
          ))}
        </select>
      </div>
      <button type="submit" className="button button-dark" disabled={pending}>
        Add manufacturer
      </button>
    </form>
  );
}
