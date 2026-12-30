import { existsSync, openSync, readSync, closeSync } from 'node:fs';
import path from 'node:path';

/**
 * Pixel width of an image, read from its header at build time.
 *
 * Needed because the srcset used to describe every master as `1200w`. Most of
 * this library is 396px square, so the browser was told a 396px file was the
 * 1200px candidate, picked it for a 560px slot and upscaled it — which is what
 * "the images look blurry" actually was.
 */
const widthCache = new Map<string, number>();

function imageWidth(absPath: string): number {
  const hit = widthCache.get(absPath);
  if (hit !== undefined) return hit;

  let width = 0;
  try {
    const fd = openSync(absPath, 'r');
    const buf = Buffer.alloc(64 * 1024);
    const read = readSync(fd, buf, 0, buf.length, 0);
    closeSync(fd);

    if (buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP') {
      const chunk = buf.toString('ascii', 12, 16);
      if (chunk === 'VP8X') width = 1 + (buf[24] | (buf[25] << 8) | (buf[26] << 16));
      else if (chunk === 'VP8L') width = 1 + (buf.readUInt32LE(21) & 0x3fff);
      else if (chunk === 'VP8 ') width = buf.readUInt16LE(26) & 0x3fff;
    } else if (buf.readUInt32BE(0) === 0x89504e47) {
      width = buf.readUInt32BE(16);
    } else if (buf[0] === 0xff && buf[1] === 0xd8) {
      // Walk the JPEG marker segments to the start-of-frame that carries the size.
      let i = 2;
      while (i + 9 < read) {
        if (buf[i] !== 0xff) { i++; continue; }
        const marker = buf[i + 1];
        const len = buf.readUInt16BE(i + 2);
        if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) {
          width = buf.readUInt16BE(i + 7);
          break;
        }
        i += 2 + len;
      }
    }
  } catch {
    width = 0;
  }
  widthCache.set(absPath, width);
  return width;
}

/** Real pixel width of the file served for `src` (its .webp sibling when one exists), or 0. */
export function masterWidth(src: string): number {
  const pub = path.join(process.cwd(), 'public');
  const webp = src.replace(/\.(png|jpe?g)$/i, '.webp');
  const file = existsSync(path.join(pub, webp.replace(/^\//, ''))) ? webp : src;
  return imageWidth(path.join(pub, file.replace(/^\//, '')));
}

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

  // The pipeline writes a .webp beside every PNG / JPEG, so the widest
  // candidate is that sibling rather than the original.
  const webpMaster = src.replace(/\.(png|jpe?g)$/i, '.webp');
  const master = existsSync(path.join(pub, webpMaster.replace(/^\//, ''))) ? webpMaster : src;
  const masterWidth = imageWidth(path.join(pub, master.replace(/^\//, '')));

  // Describe the master by its real width, and drop any rendition that is not
  // actually narrower than it — otherwise the browser is offered two
  // descriptors for one file and may upscale a small master into a large slot.
  const usable = masterWidth ? candidates.filter(({ w }) => w < masterWidth) : candidates;
  const srcset = [
    ...usable.map(({ w, url }) => `${url} ${w}w`),
    `${master} ${masterWidth || 1200}w`,
  ].join(', ');

  // Fallback for anything that ignores srcset: the smallest rendition that is
  // still at least as wide as the layout box.
  const fallback = usable.find(({ w }) => w >= displayWidth)?.url ?? master;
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
