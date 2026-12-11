/**
 * next/image loader for the pre-sized photos in public/images.
 *
 * Each photo is stored at a few fixed widths (see scripts/photos.json), so
 * this picks the smallest stored file at least as wide as the one requested.
 * It replaces the built-in optimiser, which needs the native `sharp` binary
 * that Smart App Control blocks on the development machine.
 */
const WIDTHS = [480, 960, 1600];

export default function imageLoader({ src, width }: { src: string; width: number; quality?: number }) {
  if (!src.startsWith("/images/") || !src.endsWith(".webp")) return src;
  const w = WIDTHS.find((x) => x >= width) ?? WIDTHS[WIDTHS.length - 1];
  return src.replace(/\.webp$/, `-${w}.webp`);
}
