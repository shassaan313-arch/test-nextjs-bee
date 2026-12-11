import Link from "next/link";
import type { SessionUser } from "@/lib/session";
import { SITE_NAME } from "@/lib/site";
import { LogoMark } from "./icons";

const NAV = {
  admin: [
    { href: "/admin/", label: "Overview" },
    { href: "/admin/orders/", label: "Orders" },
    { href: "/admin/catalogue/", label: "Catalogue" },
    { href: "/admin/quotes/", label: "Quotes" },
    { href: "/admin/trade/", label: "Trade accounts" },
    { href: "/admin/manufacturers/", label: "Manufacturers" },
    { href: "/admin/users/", label: "Users & roles" },
  ],
  manufacturer: [
    { href: "/manufacturer/", label: "Overview" },
    { href: "/manufacturer/products/", label: "Products" },
    { href: "/manufacturer/orders/", label: "Orders & production" },
    { href: "/manufacturer/quotes/", label: "Quotes" },
  ],
} as const;

/** Sidebar + header frame for portal pages. */
export function PortalFrame({
  user,
  area,
  active,
  title,
  children,
}: {
  user: SessionUser;
  area: "admin" | "manufacturer";
  active: string;
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="portal">
      <aside className="portal-side">
        <Link href={`/${area}/`} className="logo logo-light">
          <LogoMark size={26} />
          <span>{SITE_NAME}</span>
        </Link>
        <p className="portal-area">{area === "admin" ? "Admin" : "Manufacturer"}</p>
        <nav aria-label="Portal">
          <ul>
            {NAV[area].map((item) => (
              <li key={item.href}>
                <Link href={item.href} aria-current={item.href === active ? "page" : undefined}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="portal-user">
          <strong>{user.name}</strong>
          <span>{user.email}</span>
          <Link href="/en-gb/account/">Account</Link>
          <Link href="/en-gb/">View shop</Link>
        </div>
      </aside>
      <main className="portal-main" id="main">
        <h1>{title}</h1>
        {children}
      </main>
    </div>
  );
}
