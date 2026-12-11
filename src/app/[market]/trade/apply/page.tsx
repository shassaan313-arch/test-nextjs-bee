import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { market as marketParam } from "next/root-params";
import { TradeForm } from "@/components/account-forms";
import { AccountShell } from "@/components/account-shell";
import { accountText, formText } from "@/lib/i18n-account";
import { isMarket, MARKETS } from "@/lib/markets";
import { companyFor, getSessionUser } from "@/lib/session";

export const metadata: Metadata = { title: "Apply for a trade account", robots: { index: false, follow: true } };

// Reads the session cookie at request time.
export const instant = false;

export default async function TradeApplyPage() {
  const market = await marketParam();
  if (!market || !isMarket(market)) notFound();
  const t = accountText(MARKETS[market].lang);
  const user = await getSessionUser();
  const existing = user ? await companyFor(user.id, "trade") : null;

  return (
    <AccountShell title={t.applyTitle} text={t.applyText} wide>
      {existing ? (
        <div className="form-success" role="status">
          <p>
            {t.alreadyApplied} {t.tradeStatus[existing.status]}
          </p>
          <Link href={`/${market}/account/`} className="button button-dark">
            {t.accountTitle}
          </Link>
        </div>
      ) : (
        <TradeForm t={formText(MARKETS[market].lang)} market={market} signedIn={Boolean(user)} />
      )}
    </AccountShell>
  );
}
