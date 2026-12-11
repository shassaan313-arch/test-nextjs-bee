import type { CartView } from "@/lib/cart";
import type { ShopText } from "@/lib/i18n-shop";
import { MARKETS, type MarketCode } from "@/lib/markets";
import { formatMinor } from "@/lib/money";

export function OrderTotals({ cart, s, market }: { cart: CartView; s: ShopText; market: MarketCode }) {
  const m = MARKETS[market];
  const money = (n: number) => formatMinor(n, cart.currency, m.hreflang);
  return (
    <dl className="totals">
      <div>
        <dt>{s.subtotal}</dt>
        <dd>{money(cart.subtotalMinor)}</dd>
      </div>
      <div>
        <dt>{s.delivery}</dt>
        <dd>{cart.shippingMinor === 0 ? s.deliveryFree : money(cart.shippingMinor)}</dd>
      </div>
      {cart.taxAddedMinor > 0 && (
        <div>
          <dt>{s.tax}</dt>
          <dd>{money(cart.taxAddedMinor)}</dd>
        </div>
      )}
      <div className="totals-total">
        <dt>{s.total}</dt>
        <dd>{money(cart.totalMinor)}</dd>
      </div>
      <p className="muted small">
        {cart.taxIncludedMinor > 0
          ? `${s.taxIncluded} (${money(cart.taxIncludedMinor)})`
          : cart.taxAddedMinor > 0
            ? ""
            : s.taxExtra}
      </p>
    </dl>
  );
}
