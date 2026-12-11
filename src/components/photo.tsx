import Image from "next/image";
import { PHOTOS, type PhotoName } from "@/content/photos";
import type { Lang } from "@/lib/markets";

/**
 * A photo that fills its (positioned, sized) parent. `sizes` tells the
 * browser how wide it is shown so it downloads the right file.
 */
export function Photo({
  name,
  lang,
  sizes,
  priority,
  className,
  decorative,
}: {
  name: PhotoName;
  lang: Lang;
  sizes: string;
  priority?: boolean;
  className?: string;
  /** Next to text that already says the same thing: hide from screen readers. */
  decorative?: boolean;
}) {
  return (
    <Image
      src={`/images/${name}.webp`}
      alt={decorative ? "" : PHOTOS[name][lang]}
      fill
      sizes={sizes}
      preload={priority}
      className={className ? `photo ${className}` : "photo"}
    />
  );
}
