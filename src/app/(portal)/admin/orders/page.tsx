import { FulfilmentList } from "@/components/fulfilment";
import { PortalFrame } from "@/components/portal-frame";
import { requireUser } from "@/lib/session";

export const metadata = { title: "Orders" };
export const instant = false;

export default async function AdminOrders() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/orders/" });
  return (
    <PortalFrame user={me} area="admin" active="/admin/orders/" title="Orders">
      <p className="muted">
        Every order, newest first. Lines for products without a manufacturer are dispatched from here; manufacturers see and
        dispatch their own lines in their portal.
      </p>
      <FulfilmentList makerId={null} admin />
    </PortalFrame>
  );
}
