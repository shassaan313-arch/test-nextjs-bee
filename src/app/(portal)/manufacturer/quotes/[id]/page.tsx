import { notFound } from "next/navigation";
import { PortalFrame } from "@/components/portal-frame";
import { QuoteWorkbench } from "@/components/quote-workbench";
import { quoteBundle } from "@/lib/quotes";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Quote" };
export const instant = false;

export default async function MakerQuote({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(["manufacturer"], { login: "/en-gb/account/login/?next=/manufacturer/quotes/" });
  const maker = await companyFor(me.id, "manufacturer");
  const bundle = await quoteBundle((await params).id);
  if (!bundle || !maker || bundle.quote.manufacturerId !== maker.id) notFound();
  return (
    <PortalFrame user={me} area="manufacturer" active="/manufacturer/quotes/" title={`Quote ${bundle.quote.number}`}>
      <QuoteWorkbench bundle={bundle} />
    </PortalFrame>
  );
}
