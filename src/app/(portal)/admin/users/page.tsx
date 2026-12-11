import { desc } from "drizzle-orm";
import { db } from "@/db";
import { user } from "@/db/schema";
import { PortalFrame } from "@/components/portal-frame";
import { requireUser } from "@/lib/session";
import { setUserRole } from "../actions";

export const metadata = { title: "Users & roles" };

// Reads the session cookie at request time.
export const instant = false;

const date = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const ROLES = [
  { value: "customer", label: "Customer (B2C)" },
  { value: "trade", label: "Trade (B2B)" },
  { value: "manufacturer", label: "Manufacturer" },
  { value: "admin", label: "Admin" },
];

export default async function Users() {
  const me = await requireUser(["admin"], { login: "/en-gb/account/login/?next=/admin/users/" });
  const users = await db.select().from(user).orderBy(desc(user.createdAt)).limit(500);

  return (
    <PortalFrame user={me} area="admin" active="/admin/users/" title="Users & roles">
      <p className="portal-note">
        Trade roles are normally set by approving a trade application, and manufacturer roles by adding a manufacturer.
        Change a role here only to correct an account.
      </p>
      <div className="table-wrap">
        <table className="data-table">
          <thead>
            <tr>
              <th scope="col">Name</th>
              <th scope="col">Email</th>
              <th scope="col">Joined</th>
              <th scope="col">Role</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u.id}>
                <th scope="row">{u.name}</th>
                <td>{u.email}</td>
                <td>{date.format(u.createdAt)}</td>
                <td>
                  {u.id === me.id ? (
                    <span className="status status-approved">{u.role} (you)</span>
                  ) : (
                    <form action={setUserRole} className="inline-form">
                      <input type="hidden" name="userId" value={u.id} />
                      <label className="visually-hidden" htmlFor={`role-${u.id}`}>
                        Role for {u.email}
                      </label>
                      <select id={`role-${u.id}`} name="role" defaultValue={u.role}>
                        {ROLES.map((r) => (
                          <option key={r.value} value={r.value}>
                            {r.label}
                          </option>
                        ))}
                      </select>
                      <button type="submit" className="button button-outline button-sm">
                        Save
                      </button>
                    </form>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PortalFrame>
  );
}
