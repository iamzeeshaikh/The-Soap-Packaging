// Build optimized public images from media-src/uploads.
// - SVG/GIF/ICO: copied as-is
// - PNG/JPEG: resized to max 1200px wide, recompressed, plus a .webp sibling
// - Every raster also gets -400.webp / -800.webp renditions, which is what the
//   card grids and galleries put in their srcset — the cards render at ~300px
//   and were previously downloading the full 1200px file (up to 476KB each)
// - Generates favicon.ico / favicon.png / apple-touch-icon.png from the logo
import { promises as fs } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import sharp from 'sharp';

const ROOT = path.dirname(fileURLToPath(import.meta.url));
const SRC = path.join(ROOT, '..', 'media-src', 'uploads');
const DEST = path.join(ROOT, '..', 'public', 'images', 'uploads');
const PUB = path.join(ROOT, '..', 'public');

const MAX_W = 1200;
/** Widths of the small renditions every raster gets, for card/grid srcsets. */
const RENDITIONS = [200, 400, 800];
let converted = 0, copied = 0, webps = 0, thumbs = 0;

/** Emit `<name>-400.webp` / `-800.webp` beside `out`, skipping upscales. */
async function renditions(source, out) {
  const meta = await sharp(source, { failOn: 'none' }).metadata();
  for (const w of RENDITIONS) {
    if ((meta.width ?? 0) <= w) continue;
    const dest = out.replace(/\.(png|jpe?g|webp)$/i, `-${w}.webp`);
    await sharp(source, { failOn: 'none' })
      .resize({ width: w, withoutEnlargement: true })
      .webp({ quality: 78 })
      .toFile(dest);
    thumbs++;
  }
}

async function* walk(dir) {
  for (const e of await fs.readdir(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) yield* walk(p);
    else yield p;
  }
}

async function run() {
  await fs.mkdir(DEST, { recursive: true });
  for await (const file of walk(SRC)) {
    const rel = path.relative(SRC, file);
    const out = path.join(DEST, rel);
    await fs.mkdir(path.dirname(out), { recursive: true });
    const ext = path.extname(file).toLowerCase();
    if (['.png', '.jpg', '.jpeg'].includes(ext)) {
      const img = sharp(file, { failOn: 'none' });
      const meta = await img.metadata();
      const width = Math.min(meta.width ?? MAX_W, MAX_W);
      let pipe = sharp(file, { failOn: 'none' }).resize({ width, withoutEnlargement: true });
      if (ext === '.png') pipe = pipe.png({ compressionLevel: 9, palette: true });
      else pipe = pipe.jpeg({ quality: 78, mozjpeg: true });
      await pipe.toFile(out);
      // .webp sibling with same basename
      const webpOut = out.replace(/\.(png|jpe?g)$/i, '.webp');
      await sharp(file, { failOn: 'none' })
        .resize({ width, withoutEnlargement: true })
        .webp({ quality: 82 })
        .toFile(webpOut);
      await renditions(file, out);
      converted++; webps++;
    } else {
      await fs.copyFile(file, out);
      copied++;
      if (ext === '.webp') await renditions(file, out);
    }
  }

  // favicons: the soap-box icon cropped out of the brand logo (x 68-120 of the 500x40 file),
  // upscaled with nearest-neighbor to keep its pixel edges crisp
  const logo = path.join(SRC, '2023/10/Logo-The-Soap-Packaging.png');
  // note: sharp's trim() blanks the colors of this palette PNG — the crop is already tight, so no trim
  const iconBuf = await sharp(logo).extract({ left: 68, top: 0, width: 52, height: 40 }).png().toBuffer();
  const square = (size) =>
    sharp(iconBuf).resize({
      width: size, height: size, fit: 'contain', kernel: 'nearest',
      background: { r: 255, g: 255, b: 255, alpha: 0 },
    });
  await square(192).png().toFile(path.join(PUB, 'favicon.png'));
  await square(180).flatten({ background: '#ffffff' }).png().toFile(path.join(PUB, 'apple-touch-icon.png'));
  const png32 = await square(32).png().toBuffer();
  // Minimal ICO wrapper around the 32px PNG (valid for all modern browsers)
  const ico = Buffer.alloc(22);
  ico.writeUInt16LE(0, 0); ico.writeUInt16LE(1, 2); ico.writeUInt16LE(1, 4);
  ico[6] = 32; ico[7] = 32; ico[8] = 0; ico[9] = 0;
  ico.writeUInt16LE(1, 10); ico.writeUInt16LE(32, 12);
  ico.writeUInt32LE(png32.length, 14); ico.writeUInt32LE(22, 18);
  await fs.writeFile(path.join(PUB, 'favicon.ico'), Buffer.concat([ico, png32]));

  console.log(`images: converted=${converted} copied=${copied} webp=${webps} renditions=${thumbs}`);
}

run().catch((e) => { console.error(e); process.exit(1); });
