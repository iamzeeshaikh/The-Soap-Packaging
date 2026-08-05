import { chromium } from 'playwright';
const browser = await chromium.launch();
for (const w of [320]) {
  const page = await (await browser.newContext({ viewport: { width: w, height: 900 } })).newPage();
  await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
  const bad = await page.evaluate(() => {
    const cw = document.documentElement.clientWidth;
    const out = [];
    document.querySelectorAll('*').forEach((el) => {
      const r = el.getBoundingClientRect();
      if (r.right > cw + 1 && r.width > 10) out.push(`${el.tagName}.${(el.className||'').toString().slice(0,50)} right=${Math.round(r.right)} w=${Math.round(r.width)}`);
    });
    return out.slice(0, 12);
  });
  console.log(`--- ${w}px ---`); bad.forEach((b) => console.log(b));
}
await browser.close();
