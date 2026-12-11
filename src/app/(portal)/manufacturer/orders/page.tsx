import { FulfilmentList, productionCounts } from "@/components/fulfilment";
import { PortalFrame } from "@/components/portal-frame";
import { companyFor, requireUser } from "@/lib/session";

export const metadata = { title: "Orders" };
export const instant = false;

export default async function MakerOrders() {
  const me = await requireUser(["manufacturer"], { login: "/en-gb/account/login/?next=/manufacturer/orders/" });
  const maker = await companyFor(me.id, "manufacturer");
  const counts = maker ? await productionCounts(maker.id) : null;
  return (
    <PortalFrame user={me} area="manufacturer" active="/manufacturer/orders/" title="Orders and production">
      {!maker ? (
        <p className="empty-note">This account is not linked to a manufacturer yet.</p>
      ) : (
        <>
          {counts && (
            <ul className="stat-grid stat-grid-small">
              {Object.entries(counts).map(([k, v]) => (
                <li key={k} className="stat">
                  <span className="stat-value">{v}</span>
                  <span className="stat-label">Made to measure: {k.replace("_", " ")}</span>
                </li>
              ))}
            </ul>
          )}
          <FulfilmentList makerId={maker.id} />
        </>
      )}
    </PortalFrame>
  );
}
