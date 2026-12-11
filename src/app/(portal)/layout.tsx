import type { Metadata } from "next";
import { fontVariables } from "@/lib/fonts";
import { SITE_NAME, SITE_URL } from "@/lib/site";
import "../globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: { default: `Portal | ${SITE_NAME}`, template: `%s | Portal | ${SITE_NAME}` },
  robots: { index: false, follow: false },
};

/** Root layout for the admin and manufacturer portals (/admin, /manufacturer). */
export default function PortalLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" className={fontVariables}>
      <body className="portal-body">{children}</body>
    </html>
  );
}
