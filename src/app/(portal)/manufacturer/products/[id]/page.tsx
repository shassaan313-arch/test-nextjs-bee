import { notFound } from "next/navigation";
import { PortalFrame } from "@/components/portal-frame";
import { ProductForm } from "@/components/product-form";
import { EMPTY_PRODUCT, photoOptions, productFormValues, productRows } from "@/lib/product-admin";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Edit product" };
export const instant = false;

/** /manufacturer/products/new/ creates; /manufacturer/products/<id>/ edits the maker's own product. */
export default async function MakerProduct({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(["manufacturer"], { login: "/en-gb/account/login/?next=/manufacturer/products/" });
  const maker = await companyFor(me.id, "manufacturer");
  if (!maker) notFound();
  const { id } = await params;
  let values = EMPTY_PRODUCT;
  if (id !== "new") {
    const own = (await productRows({ manufacturerId: maker.id })).some((p) => p.id === id);
    const found = own ? await productFormValues(id) : null;
    if (!found) notFound();
    values = found;
  }
  return (
    <PortalFrame
      user={me}
      area="manufacturer"
      active="/manufacturer/products/"
      title={id === "new" ? "New product" : `Edit ${values.name.en}`}
    >
      <ProductForm values={values} photos={photoOptions()} isAdmin={false} />
    </PortalFrame>
  );
}
