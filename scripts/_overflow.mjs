import { chromium } from 'playwright';
const [base, path, w] = process.argv.slice(2);
const b = await chromium.launch();
const p = await b.newPage({ viewport: { width: Number(w), height: 900 } });
await p.goto(base + path, { waitUntil: 'networkidle' });
const bad = await p.evaluate((vw) => {
  const out = [];
  document.querySelectorAll('*').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.width === 0 && r.height === 0) return;
    if (r.right > vw + 1 || r.left < -1) {
      out.push({
        tag: el.tagName.toLowerCase(),
        cls: (el.className && String(el.className).slice(0, 60)) || '',
        left: Math.round(r.left), right: Math.round(r.right), w: Math.round(r.width),
        pos: getComputedStyle(el).position,
      });
    }
  });
  return out.slice(0, 25);
}, Number(w));
console.log(JSON.stringify(bad, null, 1));
await b.close();
