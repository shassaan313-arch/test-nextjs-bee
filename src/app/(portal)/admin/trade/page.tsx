import { desc, eq } from "drizzle-orm";
import { db } from "@/db";
import { company, companyMember, user } from "@/db/schema";
import { PortalFrame } from "@/components/portal-frame";
import { requireUser } from "@/lib/session";
import { reviewTrade } from "../actions";

export const metadata = { title: "Trade accounts" };

// Reads the session cookie at request time.
export const instant = false;

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });

export default async function TradeAccounts() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/trade/" });
  const rows = await db
    .select({ company, contact: { name: user.name, email: user.email } })
    .from(company)
    .leftJoin(companyMember, eq(companyMember.companyId, company.id))
    .leftJoin(user, eq(user.id, companyMember.userId))
    .where(eq(company.kind, "trade"))
    .orderBy(desc(company.createdAt));

  return (
    <PortalFrame user={me} area="admin" active="/admin/trade/" title="Trade accounts">
      {rows.length === 0 ? (
        <p className="empty-note">No trade applications yet. They appear here when a business applies at /trade/apply/.</p>
      ) : (
        <div className="table-wrap">
          <table className="data-table">
            <thead>
              <tr>
                <th scope="col">Company</th>
                <th scope="col">Contact</th>
                <th scope="col">Market</th>
                <th scope="col">Applied</th>
                <th scope="col">Status</th>
                <th scope="col">Review</th>
              </tr>
            </thead>
            <tbody>
              {rows.map(({ company: c, contact }) => (
                <tr key={c.id}>
                  <th scope="row">
                    {c.name}
                    <small>
                      {[c.taxNumber && `Tax ${c.taxNumber}`, c.registrationNumber && `Reg ${c.registrationNumber}`]
                        .filter(Boolean)
                        .join(" · ")}
                    </small>
                    {c.address && (
                      <small>
                        {c.address.line1}, {c.address.city} {c.address.postcode}
                      </small>
                    )}
                  </th>
                  <td>
                    {contact?.name}
                    <small>{contact?.email}</small>
                    {c.phone && <small>{c.phone}</small>}
                  </td>
                  <td>{c.market}</td>
                  <td>{date.format(c.createdAt)}</td>
                  <td>
                    <span className={`status status-${c.status}`}>{c.status}</span>
                    {c.invoiceTermsDays && <small>Invoice {c.invoiceTermsDays} days</small>}
                  </td>
                  <td>
                    <form action={reviewTrade} className="inline-form">
                      <input type="hidden" name="companyId" value={c.id} />
                      <label className="visually-hidden" htmlFor={`terms-${c.id}`}>
                        Invoice terms
                      </label>
                      <select id={`terms-${c.id}`} name="terms" defaultValue={c.invoiceTermsDays ? String(c.invoiceTermsDays) : "none"}>
                        <option value="none">Card only</option>
                        <option value="14">Invoice 14 days</option>
                        <option value="30">Invoice 30 days</option>
                        <option value="60">Invoice 60 days</option>
                      </select>
                      <button type="submit" name="decision" value="approve" className="button button-dark button-sm">
                        {c.status === "approved" ? "Update" : "Approve"}
                      </button>
                      {c.status !== "rejected" && c.status !== "approved" && (
                        <button type="submit" name="decision" value="reject" className="button button-outline button-sm">
                          Reject
                        </button>
                      )}
                      {c.status === "approved" && (
                        <button type="submit" name="decision" value="suspend" className="button button-outline button-sm">
                          Suspend
                        </button>
                      )}
                    </form>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </PortalFrame>
  );
}
