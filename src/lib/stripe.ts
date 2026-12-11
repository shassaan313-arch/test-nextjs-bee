import "server-only";
import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Minimal Stripe Checkout client over fetch (no SDK). Needs STRIPE_SECRET_KEY;
 * the webhook needs STRIPE_WEBHOOK_SECRET.
 */

export const stripeEnabled = () => !!process.env.STRIPE_SECRET_KEY;

/** Flattens nested params into Stripe's form encoding: line_items[0][price_data][currency]=gbp */
function encode(params: Record<string, unknown>, prefix = "", out = new URLSearchParams()): URLSearchParams {
  for (const [key, value] of Object.entries(params)) {
    const name = prefix ? `${prefix}[${key}]` : key;
    if (value == null) continue;
    if (Array.isArray(value)) value.forEach((v, i) => (typeof v === "object" ? encode(v as Record<string, unknown>, `${name}[${i}]`, out) : out.append(`${name}[${i}]`, String(v))));
    else if (typeof value === "object") encode(value as Record<string, unknown>, name, out);
    else out.append(name, String(value));
  }
  return out;
}

async function stripe<T>(path: string, method: "GET" | "POST", params?: Record<string, unknown>): Promise<T> {
  const res = await fetch(`https://api.stripe.com/v1/${path}`, {
    method,
    headers: {
      Authorization: `Bearer ${process.env.STRIPE_SECRET_KEY}`,
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: params ? encode(params) : undefined,
    cache: "no-store",
  });
  const json = (await res.json()) as T & { error?: { message: string } };
  if (!res.ok) throw new Error(`Stripe ${path}: ${json.error?.message ?? res.status}`);
  return json;
}

export interface CheckoutLine {
  name: string;
  unitMinor: number;
  qty: number;
}

export async function createCheckoutSession(input: {
  orderId: string;
  email: string;
  currency: string;
  lines: CheckoutLine[];
  successUrl: string;
  cancelUrl: string;
  locale: string;
}): Promise<{ id: string; url: string }> {
  return stripe("checkout/sessions", "POST", {
    mode: "payment",
    customer_email: input.email,
    client_reference_id: input.orderId,
    metadata: { orderId: input.orderId },
    payment_intent_data: { metadata: { orderId: input.orderId } },
    success_url: input.successUrl,
    cancel_url: input.cancelUrl,
    locale: input.locale,
    line_items: input.lines
      .filter((l) => l.unitMinor > 0)
      .map((l) => ({
        quantity: l.qty,
        price_data: { currency: input.currency.toLowerCase(), unit_amount: l.unitMinor, product_data: { name: l.name } },
      })),
  });
}

export async function getCheckoutSession(id: string) {
  return stripe<{ id: string; payment_status: string; metadata: { orderId?: string } }>(
    `checkout/sessions/${encodeURIComponent(id)}`,
    "GET",
  );
}

/** Verifies the Stripe-Signature header (v1 HMAC-SHA256, 5-minute tolerance). */
export function verifyWebhook(payload: string, header: string | null, secret: string, toleranceSec = 300): boolean {
  if (!header) return false;
  const parts = Object.fromEntries(header.split(",").map((p) => p.split("=") as [string, string]));
  const t = Number(parts.t);
  if (!Number.isFinite(t) || Math.abs(Date.now() / 1000 - t) > toleranceSec) return false;
  const expected = createHmac("sha256", secret).update(`${t}.${payload}`).digest("hex");
  const signatures = header
    .split(",")
    .filter((p) => p.startsWith("v1="))
    .map((p) => p.slice(3));
  return signatures.some((sig) => {
    const a = Buffer.from(sig, "hex");
    const b = Buffer.from(expected, "hex");
    return a.length === b.length && timingSafeEqual(a, b);
  });
}
