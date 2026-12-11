import type { PhotoName } from "@/content/photos";
import type { Lang } from "@/lib/markets";
import { Breadcrumbs, type Crumb } from "./breadcrumbs";
import { Photo } from "./photo";

/** Page header: breadcrumbs, title and intro on the left, a photo on the right. */
export function PageHero({
  crumbs,
  eyebrow,
  title,
  photo,
  lang,
  children,
}: {
  crumbs: Crumb[];
  eyebrow?: React.ReactNode;
  title: string;
  photo: PhotoName;
  lang: Lang;
  children?: React.ReactNode;
}) {
  return (
    <header className="page-hero">
      <div className="container">
        <Breadcrumbs items={crumbs} />
        <div className="page-hero-grid">
          <div className="page-hero-copy">
            {eyebrow && <p className="eyebrow">{eyebrow}</p>}
            <h1>{title}</h1>
            {children}
          </div>
          <div className="page-hero-photo">
            <Photo name={photo} lang={lang} sizes="(max-width: 980px) 100vw, 560px" priority />
          </div>
        </div>
      </div>
    </header>
  );
}
