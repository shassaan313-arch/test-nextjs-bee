"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

/**
 * Bag link with an item count. The count is fetched in the browser so every
 * shop page can stay prerendered.
 */
export function CartBadge({ href, label }: { href: string; label: string }) {
  const [count, setCount] = useState(0);

  useEffect(() => {
    let alive = true;
    const load = () =>
      fetch("/api/cart/count/", { cache: "no-store" })
        .then((r) => (r.ok ? r.json() : { count: 0 }))
        .then((d: unknown) => alive && setCount((d as { count: number }).count))
        .catch(() => {});
    const onChange = (e: Event) => {
      const n = (e as CustomEvent<number | undefined>).detail;
      if (typeof n === "number") setCount(n);
      else load();
    };
    load();
    window.addEventListener("cart:changed", onChange);
    return () => {
      alive = false;
      window.removeEventListener("cart:changed", onChange);
    };
  }, []);

  return (
    <Link href={href} className="icon-button cart-link" aria-label={count ? `${label} (${count})` : label}>
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
        <path d="M5 8h14l-1.2 11.2a2 2 0 0 1-2 1.8H8.2a2 2 0 0 1-2-1.8L5 8z" />
        <path d="M9 8V6a3 3 0 0 1 6 0v2" />
      </svg>
      {count > 0 && <span className="cart-count">{count > 99 ? "99+" : count}</span>}
    </Link>
  );
}

/** Asks the header badge to re-read the count (after checkout empties the bag). */
export function CartRefresh({ count }: { count?: number }) {
  useEffect(() => {
    window.dispatchEvent(new CustomEvent("cart:changed", { detail: count }));
  }, [count]);
  return null;
}
