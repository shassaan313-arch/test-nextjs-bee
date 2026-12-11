import "server-only";
import { asc, eq } from "drizzle-orm";
import { db, schema } from "@/db";

export async function quoteBundle(quoteId: string) {
  if (!/^[0-9a-f-]{36}$/.test(quoteId)) return null;
  const [q] = await db.select().from(schema.quote).where(eq(schema.quote.id, quoteId));
  if (!q) return null;
  const [lines, messages] = await Promise.all([
    db.select().from(schema.quoteLine).where(eq(schema.quoteLine.quoteId, q.id)),
    db
      .select({ m: schema.quoteMessage, author: { name: schema.user.name, role: schema.user.role } })
      .from(schema.quoteMessage)
      .leftJoin(schema.user, eq(schema.user.id, schema.quoteMessage.authorId))
      .where(eq(schema.quoteMessage.quoteId, q.id))
      .orderBy(asc(schema.quoteMessage.createdAt)),
  ]);
  const subtotal = lines.reduce((n, l) => n + (l.unitMinor ?? 0) * l.qty, 0);
  return { quote: q, lines, messages, subtotal };
}

export type QuoteBundle = NonNullable<Awaited<ReturnType<typeof quoteBundle>>>;
