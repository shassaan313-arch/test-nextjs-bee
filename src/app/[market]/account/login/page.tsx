import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { LoginForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";
import { accountText, formText } from "@/lib/i18n-account";
import { isMarket, MARKETS } from "@/lib/markets";

export const metadata: Metadata = { title: "Sign in", robots: { index: false, follow: false } };

// Reads ?next= at request time.
export const instant = false;

export default async function LoginPage({ searchParams }: { searchParams: Promise<{ next?: string }> }) {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const t = accountText(MARKETS[market].lang);
  const { next } = await searchParams;
  return (
    <AccountShell title={t.loginTitle} text={t.loginText}>
      <LoginForm t={formText(MARKETS[market].lang)} market={market} next={typeof next === "string" ? next : undefined} />
    </AccountShell>
  );
}
