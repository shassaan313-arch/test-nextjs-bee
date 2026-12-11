import { notFound } from "next/navigation";
import { PortalFrame } from "@/components/portal-frame";
import { ProductForm } from "@/components/product-form";
import { EMPTY_PRODUCT, photoOptions, productFormValues } from "@/lib/product-admin";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Edit product" };
export const instant = false;

export default async function AdminProduct({ params }: { params: Promise<{ id: string }> }) {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/catalogue/" });
  const { id } = await params;
  const values = id === "new" ? EMPTY_PRODUCT : await productFormValues(id);
  if (!values) notFound();
  return (
    <PortalFrame user={me} area="admin" active="/admin/catalogue/" title={id === "new" ? "New product" : `Edit ${values.name.en}`}>
      <ProductForm values={values} photos={photoOptions()} isAdmin />
    </PortalFrame>
  );
}
