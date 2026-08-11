import { existsSync } from 'node:fs';
import path from 'node:path';

/**
 * Responsive attributes for an image under /images/.
 *
 * `scripts/build-images.mjs` emits `-200.webp` / `-400.webp` / `-800.webp`
 * siblings for every raster wider than those sizes. This resolves whichever of
 * them exist at build time and returns a srcset, so a 300px-wide card no longer
 * downloads the 1200px master (which on this site runs up to 476KB a file).
 *
 * `displayWidth` is the CSS width the image is laid out at on the widest
 * breakpoint. `sizes` defaults to the card-grid shape (roughly two per row on
 * phones, fixed width above that); pass it explicitly for anything else.
 */
export function responsive(src: string, displayWidth: number, sizes?: string) {
  const pub = path.join(process.cwd(), 'public');
  const candidates = [200, 400, 800]
    .map((w) => ({ w, url: src.replace(/\.(png|jpe?g|webp)$/i, `-${w}.webp`) }))
    .filter(({ url }) => existsSync(path.join(pub, url.replace(/^\//, ''))));

  if (!candidates.length) return { src, srcset: undefined, sizes: undefined };
  const sizesAttr = sizes ?? `(max-width: 767px) 45vw, ${displayWidth}px`;

  // The master is the widest candidate so browsers can still pick it on 3x
  // screens; its real width is unknown here, so it is described by the
  // fallback 1200w the pipeline caps at.
  // The pipeline caps masters at 1200px and writes a .webp beside every PNG /
  // JPEG, so the widest candidate is that sibling rather than the original.
  const webpMaster = src.replace(/\.(png|jpe?g)$/i, '.webp');
  const master = existsSync(path.join(pub, webpMaster.replace(/^\//, ''))) ? webpMaster : src;
  const srcset = [...candidates.map(({ w, url }) => `${url} ${w}w`), `${master} 1200w`].join(', ');
  // Fallback for anything that ignores srcset: the smallest rendition that is
  // still at least as wide as the layout box.
  const fallback = candidates.find(({ w }) => w >= displayWidth)?.url ?? src;
  return { src: fallback, srcset, sizes: sizesAttr };
}

/**
 * The best existing rendition of `src` at or above `width`, for <link rel=preload>.
 *
 * Blindly rewriting a path to `-800.webp` names a file the pipeline may never
 * have emitted — small masters have no larger renditions — and the browser then
 * warns about an unused preload while the real LCP image loads unprioritised.
 */
export function preloadSrc(src: string, width = 800): string | undefined {
  const pub = path.join(process.cwd(), 'public');
  const exists = (u: string) => existsSync(path.join(pub, u.replace(/^\//, '')));

  const rendition = [200, 400, 800]
    .filter((w) => w >= width)
    .map((w) => src.replace(/\.(png|jpe?g|webp)$/i, `-${w}.webp`))
    .find(exists);
  if (rendition) return rendition;

  const webpMaster = src.replace(/\.(png|jpe?g)$/i, '.webp');
  if (exists(webpMaster)) return webpMaster;
  return exists(src) ? src : undefined;
}
