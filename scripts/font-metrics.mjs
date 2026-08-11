/**
 * Read the metrics needed for a metric-matched @font-face fallback.
 *
 * The fallback stack is Helvetica Neue / Arial / Helvetica. Scaling that
 * fallback to the webfont's own advance width and vertical metrics is what
 * stops a headline re-wrapping when the webfont swaps in, and it is why CLS on
 * this site is zero. Swapping the typeface without recomputing these would
 * quietly reintroduce the shift.
 *
 *   node scripts/font-metrics.mjs <font.ttf> [<font.ttf> ...]
 */
import fs from 'node:fs';

// Average advance width, weighted by how often each character appears in
// English. The space carries 17% of the weight and is much narrower than a
// letter, so an unweighted a–z average is materially wrong — that is what makes
// this agree with the values already committed for Roboto and Source Sans Pro.
const WEIGHTS = {
  a: 0.0668, b: 0.01228, c: 0.02234, d: 0.02752, e: 0.10345, f: 0.01984,
  g: 0.01737, h: 0.04688, i: 0.05743, j: 0.00087, k: 0.00693, l: 0.03465,
  m: 0.02103, n: 0.05758, o: 0.06154, p: 0.01528, q: 0.00087, r: 0.05028,
  s: 0.05263, t: 0.07357, u: 0.02116, v: 0.00825, w: 0.01813, x: 0.00123,
  y: 0.01623, z: 0.00062, ' ': 0.17423,
};

// Arial and Helvetica advance widths at 2048 units/em, in the same order.
const ARIAL_WIDTHS = {
  a: 1139, b: 1139, c: 1024, d: 1139, e: 1139, f: 569, g: 1139, h: 1139, i: 455,
  j: 455, k: 1024, l: 455, m: 1706, n: 1139, o: 1139, p: 1139, q: 1139, r: 682,
  s: 1024, t: 569, u: 1139, v: 1024, w: 1479, x: 1024, y: 1024, z: 1024, ' ': 569,
};

const weighted = (widthOf, upem) => {
  let sum = 0;
  let total = 0;
  for (const [ch, w] of Object.entries(WEIGHTS)) {
    sum += widthOf(ch) * w;
    total += w;
  }
  return sum / total / upem;
};

const ARIAL_AVG = weighted((c) => ARIAL_WIDTHS[c], 2048);

function tables(buf) {
  const numTables = buf.readUInt16BE(4);
  const out = {};
  for (let i = 0; i < numTables; i++) {
    const p = 12 + i * 16;
    out[buf.toString('ascii', p, p + 4)] = { off: buf.readUInt32BE(p + 8), len: buf.readUInt32BE(p + 12) };
  }
  return out;
}

/** Character -> glyph id, via the Windows BMP format 4 subtable. */
function cmap(buf, t) {
  const base = t.cmap.off;
  const n = buf.readUInt16BE(base + 2);
  let sub = 0;
  for (let i = 0; i < n; i++) {
    const p = base + 4 + i * 8;
    const platform = buf.readUInt16BE(p);
    const encoding = buf.readUInt16BE(p + 2);
    if ((platform === 3 && (encoding === 1 || encoding === 10)) || platform === 0) {
      sub = base + buf.readUInt32BE(p + 4);
      if (platform === 3 && encoding === 1) break;
    }
  }
  if (!sub || buf.readUInt16BE(sub) !== 4) throw new Error('no format 4 cmap subtable');

  const segX2 = buf.readUInt16BE(sub + 6);
  const ends = sub + 14;
  const starts = ends + segX2 + 2;
  const deltas = starts + segX2;
  const ranges = deltas + segX2;

  return (code) => {
    for (let s = 0; s < segX2 / 2; s++) {
      if (buf.readUInt16BE(ends + s * 2) < code) continue;
      const start = buf.readUInt16BE(starts + s * 2);
      if (start > code) return 0;
      const delta = buf.readInt16BE(deltas + s * 2);
      const rangeOff = buf.readUInt16BE(ranges + s * 2);
      if (rangeOff === 0) return (code + delta) & 0xffff;
      const gp = ranges + s * 2 + rangeOff + (code - start) * 2;
      const g = buf.readUInt16BE(gp);
      return g === 0 ? 0 : (g + delta) & 0xffff;
    }
    return 0;
  };
}

for (const file of process.argv.slice(2)) {
  const buf = fs.readFileSync(file);
  const t = tables(buf);

  const upem = buf.readUInt16BE(t.head.off + 18);
  const ascent = buf.readInt16BE(t.hhea.off + 4);
  const descent = buf.readInt16BE(t.hhea.off + 6);
  const lineGap = buf.readInt16BE(t.hhea.off + 8);
  const numHMetrics = buf.readUInt16BE(t.hhea.off + 34);

  const toGlyph = cmap(buf, t);
  const advance = (gid) => {
    const i = Math.min(gid, numHMetrics - 1);
    return buf.readUInt16BE(t.hmtx.off + i * 4);
  };

  const avg = weighted((ch) => advance(toGlyph(ch.charCodeAt(0))), upem);
  const sizeAdjust = avg / ARIAL_AVG;
  const pct = (v) => `${(v * 100).toFixed(2)}%`;

  console.log(file.split('/').pop());
  console.log(`  size-adjust: ${pct(sizeAdjust)}; ascent-override: ${pct(ascent / upem / sizeAdjust)}; ` +
              `descent-override: ${pct(Math.abs(descent) / upem / sizeAdjust)}; ` +
              `line-gap-override: ${pct(lineGap / upem / sizeAdjust)};`);
}
