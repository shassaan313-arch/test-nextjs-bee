import "server-only";
import { and, eq } from "drizzle-orm";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { db, dbReady } from "@/db";
import { company, companyMember, type CompanyKind, type Role } from "@/db/schema";
import { auth } from "./auth";

/**
 * Data access layer for the signed-in user. Every page, server action and
 * route handler that needs a user goes through here, so permission checks
 * live in one place and run on the server, close to the data.
 */

export interface SessionUser {
  id: string;
  name: string;
  email: string;
  role: Role;
}

export async function getSessionUser(): Promise<SessionUser | null> {
  // Read the request first: this marks the page as per-request, so the build
  // never tries to prerender it (and never opens the database for it).
  const requestHeaders = await headers();
  await dbReady();
  const result = await auth.api.getSession({ headers: requestHeaders });
  if (!result) return null;
  const u = result.user as typeof result.user & { role?: string; banned?: boolean | null };
  if (u.banned) return null;
  return { id: u.id, name: u.name, email: u.email, role: (u.role as Role) ?? "customer" };
}

/** Redirects to login when signed out, or to `fallback` when the role is not allowed. */
export async function requireUser(roles?: Role[], options: { login?: string; fallback?: string } = {}) {
  const u = await getSessionUser();
  if (!u) redirect(options.login ?? "/en-gb/account/login/");
  if (roles && !roles.includes(u.role)) redirect(options.fallback ?? "/");
  return u;
}

/** For server actions: throws instead of redirecting. */
export async function assertRole(roles: Role[]): Promise<SessionUser> {
  const u = await getSessionUser();
  if (!u || !roles.includes(u.role)) throw new Error("Not allowed");
  return u;
}

/** The user's trade company when it is approved: the gate for trade prices and invoices. */
export async function approvedTrade(user: SessionUser | null) {
  if (!user || (user.role !== "trade" && user.role !== "admin")) return null;
  const c = await companyFor(user.id, "trade");
  return c?.status === "approved" ? c : null;
}

/** The company (trade buyer or manufacturer) the user belongs to, if any. */
export async function companyFor(userId: string, kind: CompanyKind) {
  const rows = await db
    .select({ company })
    .from(companyMember)
    .innerJoin(company, eq(company.id, companyMember.companyId))
    .where(and(eq(companyMember.userId, userId), eq(company.kind, kind)))
    .limit(1);
  return rows[0]?.company ?? null;
}
