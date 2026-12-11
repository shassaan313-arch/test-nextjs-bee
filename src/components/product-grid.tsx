"use client";

import { useState, useSyncExternalStore } from "react";

export interface GridItem {
  id: string;
  tags: string[];
  price: number;
  card: React.ReactNode;
}

interface Props {
  items: GridItem[];
  filters: { tag: string; label: string }[];
  labels: {
    all: string;
    filter: string;
    sort: string;
    featured: string;
    low: string;
    high: string;
    noResults: string;
    count: string[];
  };
}

type Sort = "featured" | "low" | "high";

const subscribe = (cb: () => void) => {
  window.addEventListener("hashchange", cb);
  return () => window.removeEventListener("hashchange", cb);
};

/** Filterable, sortable product grid. A URL hash such as #gloves preselects a filter. */
export function ProductGrid({ items, filters, labels }: Props) {
  const hash = useSyncExternalStore(
    subscribe,
    () => decodeURIComponent(window.location.hash.slice(1)),
    () => "",
  );
  const [chosen, setChosen] = useState<string | null>(null);
  const [sort, setSort] = useState<Sort>("featured");

  const fromHash = filters.some((f) => f.tag === hash) ? hash : "all";
  const active = chosen ?? fromHash;

  const shown = items
    .filter((item) => active === "all" || item.tags.includes(active))
    .sort((a, b) => (sort === "low" ? a.price - b.price : sort === "high" ? b.price - a.price : 0));

  // labels.count holds the "n products" text for every possible n (index = n).
  const count = labels.count[shown.length] ?? String(shown.length);

  const choose = (tag: string) => {
    setChosen(tag);
    history.replaceState(null, "", tag === "all" ? window.location.pathname : `#${tag}`);
  };

  return (
    <div className="grid-wrap">
      <div className="grid-toolbar">
        <div className="chips" role="group" aria-label={labels.filter}>
          {[{ tag: "all", label: labels.all }, ...filters].map((f) => (
            <button
              key={f.tag}
              type="button"
              className="chip"
              aria-pressed={active === f.tag}
              onClick={() => choose(f.tag)}
            >
              {f.label}
            </button>
          ))}
        </div>
        <div className="toolbar-end">
          <span className="result-count" aria-live="polite">
            {count}
          </span>
          <label className="sort">
            <span className="visually-hidden">{labels.sort}</span>
            <select value={sort} onChange={(e) => setSort(e.target.value as Sort)}>
              <option value="featured">{labels.featured}</option>
              <option value="low">{labels.low}</option>
              <option value="high">{labels.high}</option>
            </select>
          </label>
        </div>
      </div>

      {shown.length > 0 ? (
        <ul className="product-grid">
          {shown.map((item) => (
            <li key={item.id}>{item.card}</li>
          ))}
        </ul>
      ) : (
        <div className="empty-state">
          <p>{labels.noResults}</p>
          <button type="button" className="button button-outline" onClick={() => choose("all")}>
            {labels.all}
          </button>
        </div>
      )}
    </div>
  );
}
