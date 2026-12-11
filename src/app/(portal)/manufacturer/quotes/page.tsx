import { desc, eq } from "drizzle-orm";
import { db, schema } from "@/db";
import { PortalFrame } from "@/components/portal-frame";
import { QuoteTable } from "@/components/quote-workbench";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Quotes" };
export const instant = false;

export default async function MakerQuotes() {
  const me = await requireUser(["manufacturer"], { login: "/en-gb/account/login/?next=/manufacturer/quotes/" });
  const maker = await companyFor(me.id, "manufacturer");
  const rows = maker
    ? await db.select().from(schema.quote).where(eq(schema.quote.manufacturerId, maker.id)).orderBy(desc(schema.quote.createdAt))
    : [];
  return (
    <PortalFrame user={me} area="manufacturer" active="/manufacturer/quotes/" title="Quotes to price">
      <QuoteTable rows={rows} base="/manufacturer/quotes/" />
    </PortalFrame>
  );
}
