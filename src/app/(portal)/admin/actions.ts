"use server";

import { randomUUID } from "node:crypto";
import { and, eq, inArray } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { z } from "zod";
import { db, dbReady } from "@/db";
import { auditLog, company, companyMember, user, type Role } from "@/db/schema";
import { isMarket } from "@/lib/markets";
import { assertRole } from "@/lib/session";

const ROLES = ["customer", "trade", "manufacturer", "admin"] as const satisfies readonly Role[];

async function audit(actorId: string, action: string, entity: string, entityId: string, data?: unknown) {
  await db.insert(auditLog).values({ id: randomUUID(), actorId, action, entity, entityId, data: data ?? null });
}

/** Approve or reject a trade (B2B) application and set invoice terms. */
export async function reviewTrade(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const input = z
    .object({
      companyId: z.string().min(1),
      decision: z.enum(["approve", "reject", "suspend"]),
      terms: z.enum(["none", "14", "30", "60"]).default("none"),
    })
    .parse({ companyId: form.get("companyId"), decision: form.get("decision"), terms: form.get("terms") ?? "none" });

  const status = input.decision === "approve" ? "approved" : input.decision === "reject" ? "rejected" : "suspended";
  const members = await db
    .select({ userId: companyMember.userId })
    .from(companyMember)
    .innerJoin(company, eq(company.id, companyMember.companyId))
    .where(and(eq(company.id, input.companyId), eq(company.kind, "trade")));
  if (members.length === 0) throw new Error("Trade company not found");
  const ids = members.map((m) => m.userId);

  await db.transaction(async (tx) => {
    await tx
      .update(company)
      .set({
        status,
        invoiceTermsDays: status === "approved" && input.terms !== "none" ? Number(input.terms) : null,
        reviewedAt: new Date(),
        reviewedBy: admin.id,
      })
      .where(eq(company.id, input.companyId));
    // Members gain or lose trade pricing; staff with higher roles are untouched.
    if (status === "approved") {
      await tx
        .update(user)
        .set({ role: "trade" })
        .where(and(inArray(user.id, ids), eq(user.role, "customer")));
    } else {
      await tx
        .update(user)
        .set({ role: "customer" })
        .where(and(inArray(user.id, ids), eq(user.role, "trade")));
    }
  });
  await audit(admin.id, `trade.${input.decision}`, "company", input.companyId, { terms: input.terms });
  revalidatePath("/admin", "layout");
}

/** Change a user's role. Admins cannot change their own role. */
export async function setUserRole(form: FormData) {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const input = z
    .object({ userId: z.string().min(1), role: z.enum(ROLES) })
    .parse({ userId: form.get("userId"), role: form.get("role") });
  if (input.userId === admin.id) throw new Error("You cannot change your own role");
  await db.update(user).set({ role: input.role }).where(eq(user.id, input.userId));
  await audit(admin.id, "user.role", "user", input.userId, { role: input.role });
  revalidatePath("/admin", "layout");
}

export type ManufacturerState = { error?: string; done?: boolean } | null;

/** Create a manufacturer company and link an existing user account to it. */
export async function createManufacturer(_prev: ManufacturerState, form: FormData): Promise<ManufacturerState> {
  const admin = await assertRole(["admin"]);
  await dbReady();
  const parsed = z
    .object({
      name: z.string().trim().min(2).max(160),
      email: z.string().trim().toLowerCase().email(),
      market: z.string().refine(isMarket),
    })
    .safeParse({ name: form.get("name"), email: form.get("email"), market: form.get("market") });
  if (!parsed.success) return { error: "Enter a company name, a valid email and a market." };

  const [member] = await db.select().from(user).where(eq(user.email, parsed.data.email)).limit(1);
  if (!member) return { error: "No account uses that email. Ask the manufacturer to create an account first." };
  if (member.role === "admin") return { error: "That account is an admin; use a separate account for the manufacturer." };

  const id = randomUUID();
  await db.transaction(async (tx) => {
    await tx.insert(company).values({
      id,
      kind: "manufacturer",
      name: parsed.data.name,
      market: parsed.data.market,
      status: "approved",
      reviewedAt: new Date(),
      reviewedBy: admin.id,
    });
    await tx.insert(companyMember).values({ companyId: id, userId: member.id, role: "owner" });
    await tx.update(user).set({ role: "manufacturer" }).where(eq(user.id, member.id));
  });
  await audit(admin.id, "manufacturer.create", "company", id, { userId: member.id });
  revalidatePath("/admin", "layout");
  return { done: true };
}
