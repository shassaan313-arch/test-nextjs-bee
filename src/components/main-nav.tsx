"use client";

import Link from "next/link";
import { useEffect, useId, useRef, useState } from "react";
import { IconArrowRight, IconChevronDown, IconClose, IconMenu } from "./icons";
import type { PhotoName } from "@/content/photos";
import type { Lang } from "@/lib/markets";
import { Photo } from "./photo";

export interface NavItem {
  href: string;
  label: string;
  sub?: string;
  photo?: PhotoName;
}

interface Props {
  shop: NavItem[];
  guides: NavItem[];
  links: NavItem[];
  shopAll: NavItem;
  promo: { href: string; eyebrow: string; title: string; cta: string; photo: PhotoName };
  lang: Lang;
  labels: { shop: string; guides: string; menu: string; closeMenu: string };
}

type MenuId = "shop" | "guides";

/** Desktop dropdown menus and the mobile drawer. */
export function MainNav({ shop, guides, links, shopAll, promo, labels, lang }: Props) {
  const [open, setOpen] = useState<MenuId | null>(null);
  const [drawer, setDrawer] = useState(false);
  const closeRef = useRef<HTMLButtonElement>(null);
  const id = useId();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(null);
        setDrawer(false);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("no-scroll", drawer);
    if (drawer) closeRef.current?.focus();
  }, [drawer]);

  const closeAll = () => {
    setOpen(null);
    setDrawer(false);
  };

  const menu = (menuId: MenuId, label: string, panel: React.ReactNode) => (
    <li
      className="nav-item has-menu"
      onMouseEnter={() => setOpen(menuId)}
      onMouseLeave={() => setOpen(null)}
    >
      <button
        type="button"
        className="nav-link"
        aria-expanded={open === menuId}
        aria-controls={`${id}-${menuId}`}
        onClick={() => setOpen(open === menuId ? null : menuId)}
      >
        {label}
        <IconChevronDown size={16} />
      </button>
      <div id={`${id}-${menuId}`} className="mega" data-open={open === menuId}>
        <div className="container mega-inner">{panel}</div>
      </div>
    </li>
  );

  return (
    <>
      <nav className="desktop-nav" aria-label="Main">
        <ul>
          {menu(
            "shop",
            labels.shop,
            <>
              <ul className="mega-grid">
                {shop.map((item) => (
                  <li key={item.label}>
                    <Link href={item.href} className="mega-tile" onClick={closeAll}>
                      <span className="mega-thumb">
                        {item.photo && <Photo name={item.photo} lang={lang} sizes="72px" decorative />}
                      </span>
                      <span>
                        <strong>{item.label}</strong>
                        <small>{item.sub}</small>
                      </span>
                    </Link>
                  </li>
                ))}
              </ul>
              <Link href={promo.href} className="mega-promo" onClick={closeAll}>
                <Photo name={promo.photo} lang={lang} sizes="320px" decorative />
                <span className="mega-promo-text">
                  <span className="eyebrow">{promo.eyebrow}</span>
                  <strong>{promo.title}</strong>
                  <span className="text-link">
                    {promo.cta} <IconArrowRight size={16} />
                  </span>
                </span>
              </Link>
            </>,
          )}
          {links.map((item) => (
            <li key={item.href} className="nav-item">
              <Link href={item.href} className="nav-link">
                {item.label}
              </Link>
            </li>
          ))}
          {menu(
            "guides",
            labels.guides,
            <ul className="mega-list">
              {guides.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} onClick={closeAll}>
                    <strong>{item.label}</strong>
                    <small>{item.sub}</small>
                  </Link>
                </li>
              ))}
            </ul>,
          )}
        </ul>
      </nav>

      <button
        type="button"
        className="icon-button menu-button"
        aria-expanded={drawer}
        aria-controls={`${id}-drawer`}
        onClick={() => setDrawer(true)}
      >
        <IconMenu size={22} />
        <span className="visually-hidden">{labels.menu}</span>
      </button>

      <div
        id={`${id}-drawer`}
        className="drawer"
        data-open={drawer}
        role="dialog"
        aria-modal="true"
        aria-label={labels.menu}
        hidden={!drawer}
      >
        <div className="drawer-backdrop" onClick={() => setDrawer(false)} />
        <div className="drawer-panel">
          <div className="drawer-head">
            <span className="drawer-title">{labels.menu}</span>
            <button
              ref={closeRef}
              type="button"
              className="icon-button"
              onClick={() => setDrawer(false)}
            >
              <IconClose size={22} />
              <span className="visually-hidden">{labels.closeMenu}</span>
            </button>
          </div>
          <p className="drawer-label">{labels.shop}</p>
          <ul className="drawer-tiles">
            {shop.map((item) => (
              <li key={item.label}>
                <Link href={item.href} onClick={closeAll}>
                  <span className="drawer-thumb">
                    {item.photo && <Photo name={item.photo} lang={lang} sizes="200px" decorative />}
                  </span>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <Link href={shopAll.href} className="text-link drawer-all" onClick={closeAll}>
            {shopAll.label} <IconArrowRight size={16} />
          </Link>
          <p className="drawer-label">{labels.guides}</p>
          <ul className="drawer-links">
            {[...links, ...guides].map((item) => (
              <li key={item.href}>
                <Link href={item.href} onClick={closeAll}>
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </>
  );
}
