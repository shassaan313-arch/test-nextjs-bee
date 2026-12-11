import Link from "next/link";
import { PortalFrame } from "@/components/portal-frame";
import { PortalProducts } from "@/components/portal-products";
import { productRows } from "@/lib/product-admin";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Products" };
export const instant = false;

export default async function MakerProducts({ searchParams }: { searchParams: Promise<{ saved?: string }> }) {
  const me = await requireUser(["manufacturer"], { login: "/en-gb/account/login/?next=/manufacturer/products/" });
  const maker = await companyFor(me.id, "manufacturer");
  const { saved } = await searchParams;
  return (
    <PortalFrame user={me} area="manufacturer" active="/manufacturer/products/" title="Products">
      {!maker ? (
        <p className="empty-note">This account is not linked to a manufacturer yet.</p>
      ) : (
        <>
          <div className="portal-toolbar">
            <p className="muted">
              New products and changes to live products go to an admin for review before they appear in the shop. Stock
              changes apply straight away.
            </p>
            <Link href="/manufacturer/products/new/" className="button button-dark">
              New product
            </Link>
          </div>
          {saved && <p className="form-ok">Saved {saved}.</p>}
          <PortalProducts rows={await productRows({ manufacturerId: maker.id })} editBase="/manufacturer/products/" />
        </>
      )}
    </PortalFrame>
  );
}
