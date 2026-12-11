import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { RegisterForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";
import { accountText, formText } from "@/lib/i18n-account";
import { isMarket, MARKETS } from "@/lib/markets";

export const metadata: Metadata = { title: "Create account", robots: { index: false, follow: false } };

// Reads ?next= at request time.
export const instant = false;

export default async function RegisterPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const t = accountText(MARKETS[market].lang);
  const { next } = await searchParams;
  return (
    <AccountShell title={t.registerTitle} text={t.registerText}>
      <RegisterForm t={formText(MARKETS[market].lang)} market={market} next={typeof next === "string" ? next : undefined} />
    </AccountShell>
  );
}
