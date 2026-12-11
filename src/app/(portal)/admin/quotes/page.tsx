import { desc } from "drizzle-orm";
import { db, schema } from "@/db";
import { PortalFrame } from "@/components/portal-frame";
import { QuoteTable } from "@/components/quote-workbench";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Quotes" };
export const instant = false;

export default async function AdminQuotes() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/quotes/" });
  const rows = await db.select().from(schema.quote).orderBy(desc(schema.quote.createdAt));
  return (
    <PortalFrame user={me} area="admin" active="/admin/quotes/" title="Quote requests">
      <QuoteTable rows={rows} base="/admin/quotes/" />
    </PortalFrame>
  );
}
