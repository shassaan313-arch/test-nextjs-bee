import { eq } from "drizzle-orm";
import { notFound } from "next/navigation";
import { db, schema } from "@/db";
import { PortalFrame } from "@/components/portal-frame";
import { QuoteWorkbench } from "@/components/quote-workbench";
import { quoteBundle } from "@/lib/quotes";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Quote" };
export const instant = false;

export default async function AdminQuote({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/quotes/" });
  const bundle = await quoteBundle((await params).id);
  if (!bundle) notFound();
  const makers = await db
    .select({ id: schema.company.id, name: schema.company.name })
    .from(schema.company)
    .where(eq(schema.company.kind, "manufacturer"));
  return (
    <PortalFrame user={me} area="admin" active="/admin/quotes/" title={`Quote ${bundle.quote.number}`}>
      <QuoteWorkbench bundle={bundle} makers={makers} />
    </PortalFrame>
  );
}
