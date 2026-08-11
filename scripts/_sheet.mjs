import fs from 'node:fs';
import sharp from 'sharp';
const big = JSON.parse(fs.readFileSync('/tmp/big.json', 'utf8'));
const [from, to, out] = [Number(process.argv[2]), Number(process.argv[3]), process.argv[4]];
const items = big.slice(from, to);
const T = 210, COLS = 6, PAD = 4, LAB = 20;
const rows = Math.ceil(items.length / COLS);
const cells = await Promise.all(items.map(async (r, i) => {
  const buf = await sharp('public' + r.f).resize(T, T, { fit: 'contain', background: '#fff' }).toBuffer();
  const label = Buffer.from(`<svg width="${T}" height="${LAB}"><rect width="${T}" height="${LAB}" fill="#111"/><text x="4" y="15" font-family="monospace" font-size="14" fill="#fff">${from + i}</text></svg>`);
  return sharp({ create: { width: T, height: T + LAB, channels: 3, background: '#fff' } })
    .composite([{ input: buf, top: LAB, left: 0 }, { input: label, top: 0, left: 0 }]).png().toBuffer();
}));
const W = COLS * (T + PAD), H = rows * (T + LAB + PAD);
await sharp({ create: { width: W, height: H, channels: 3, background: '#ddd' } })
  .composite(cells.map((input, i) => ({ input, left: (i % COLS) * (T + PAD), top: Math.floor(i / COLS) * (T + LAB + PAD) })))
  .png().toFile(out);
console.log('wrote', out);
