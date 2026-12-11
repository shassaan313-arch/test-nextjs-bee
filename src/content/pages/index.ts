import type { PageDef, PageId } from "../types";
import { beeSuits } from "./bee-suits";
import { beehiveTypes } from "./beehive-types";
import { keepingABeehive } from "./keeping-a-beehive";
import { starterKits } from "./starter-kits";
import { supplies } from "./supplies";

/** Every keyword page. Order sets the order in navigation and the sitemap. */
export const PAGES: PageDef[] = [
  supplies,
  beeSuits,
  starterKits,
  beehiveTypes,
  keepingABeehive,
];

export function getPage(id: PageId): PageDef {
  const page = PAGES.find((p) => p.id === id);
  if (!page) throw new Error(`Unknown page id: ${id}`);
  return page;
}
