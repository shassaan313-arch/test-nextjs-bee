"use server";

import { randomUUID } from "node:crypto";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { z } from "zod";
import { db, dbReady } from "@/db";
import { auditLog, company, companyMember } from "@/db/schema";
import { auth } from "@/lib/auth";
import { isMarket, type MarketCode } from "@/lib/markets";
import { companyFor, getSessionUser } from "@/lib/session";

export type FormState = {
  error?: "invalid" | "credentials" | "exists" | "generic";
  fields?: string[];
  done?: boolean;
} | null;

function marketFrom(form: FormData): MarketCode {
  const m = String(form.get("market") ?? "");
  return isMarket(m) ? m : "en-gb";
}

/** Only same-site paths, never "//evil.example" or full URLs. */
function safeNext(value: FormDataEntryValue | null, fallback: string) {
  const v = typeof value === "string" ? value : "";
  return v.startsWith("/") && !v.startsWith("//") && !v.startsWith("/\\") ? v : fallback;
}

function errorCode(err: unknown): string {
  const e = err as { body?: { code?: string }; code?: string };
  return e?.body?.code ?? e?.code ?? "";
}

const email = z.string().trim().toLowerCase().email().max(254);
const password = z.string().min(10).max(128);
const name = z.string().trim().min(2).max(120);

function invalid(error: z.ZodError): FormState {
  return { error: "invalid", fields: [...new Set(error.issues.map((i) => String(i.path[0])))] };
}

export async function signIn(_prev: FormState, form: FormData): Promise<FormState> {
  const market = marketFrom(form);
  const parsed = z.object({ email, password: z.string().min(1).max(128) }).safeParse({
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return invalid(parsed.error);

  await dbReady();
  try {
    await auth.api.signInEmail({ body: parsed.data, headers: await headers() });
  } catch (err) {
    return { error: errorCode(err).includes("INVALID") ? "credentials" : "generic" };
  }
  redirect(safeNext(form.get("next"), `/${market}/account/`));
}

export async function register(_prev: FormState, form: FormData): Promise<FormState> {
  const market = marketFrom(form);
  const parsed = z.object({ name, email, password }).safeParse({
    name: form.get("name"),
    email: form.get("email"),
    password: form.get("password"),
  });
  if (!parsed.success) return invalid(parsed.error);

  await dbReady();
  try {
    await auth.api.signUpEmail({ body: parsed.data, headers: await headers() });
  } catch (err) {
    return { error: errorCode(err).startsWith("USER_ALREADY_EXISTS") ? "exists" : "generic" };
  }
  redirect(safeNext(form.get("next"), `/${market}/account/`));
}

export async function signOut(form: FormData) {
  const market = marketFrom(form);
  await auth.api.signOut({ headers: await headers() });
  redirect(`/${market}/`);
}

const tradeSchema = z.object({
  companyName: z.string().trim().min(2).max(160),
  registration: z.string().trim().max(60).optional(),
  taxNumber: z.string().trim().max(60).optional(),
  website: z.string().trim().max(200).optional(),
  phone: z.string().trim().min(5).max(40),
  address1: z.string().trim().min(3).max(200),
  city: z.string().trim().min(2).max(100),
  postcode: z.string().trim().min(2).max(20),
});

const COUNTRY: Record<MarketCode, string> = { "en-gb": "GB", "en-us": "US", de: "DE", fr: "FR", "en-ie": "IE" };

/**
 * Trade (B2B) application. Signed-out applicants create their login in the
 * same step. The company starts as "pending"; an admin approves it, which
 * switches the user to the trade role.
 */
export async function applyForTrade(_prev: FormState, form: FormData): Promise<FormState> {
  const market = marketFrom(form);
  const get = (k: string) => {
    const v = form.get(k);
    return typeof v === "string" && v.trim() !== "" ? v : undefined;
  };
  const parsed = tradeSchema.safeParse({
    companyName: get("companyName"),
    registration: get("registration"),
    taxNumber: get("taxNumber"),
    website: get("website"),
    phone: get("phone"),
    address1: get("address1"),
    city: get("city"),
    postcode: get("postcode"),
  });

  await dbReady();
  let current = await getSessionUser();
  const login = current
    ? null
    : z.object({ name, email, password }).safeParse({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      });
  if (!parsed.success || (login && !login.success)) {
    const fields = [
      ...(parsed.success ? [] : parsed.error.issues.map((i) => String(i.path[0]))),
      ...(login && !login.success ? login.error.issues.map((i) => String(i.path[0])) : []),
    ];
    return { error: "invalid", fields: [...new Set(fields)] };
  }

  if (!current && login?.success) {
    try {
      await auth.api.signUpEmail({ body: login.data, headers: await headers() });
    } catch (err) {
      return { error: errorCode(err).startsWith("USER_ALREADY_EXISTS") ? "exists" : "generic" };
    }
    const created = await auth.api.signInEmail({
      body: { email: login.data.email, password: login.data.password },
      headers: await headers(),
    });
    current = {
      id: created.user.id,
      name: created.user.name,
      email: created.user.email,
      role: "customer",
    };
  }
  if (!current) return { error: "generic" };

  if (await companyFor(current.id, "trade")) return { done: true };

  const d = parsed.data;
  const id = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(company).values({
      id,
      kind: "trade",
      name: d.companyName,
      registrationNumber: d.registration ?? null,
      taxNumber: d.taxNumber ?? null,
      website: d.website ?? null,
      phone: d.phone,
      market,
      address: { line1: d.address1, city: d.city, postcode: d.postcode, country: COUNTRY[market] },
    });
    await tx.insert(companyMember).values({ companyId: id, userId: current.id, role: "owner" });
    await tx.insert(auditLog).values({
      id: randomUUID(),
      actorId: current.id,
      action: "trade.apply",
      entity: "company",
      entityId: id,
    });
  });
  return { done: true };
}
