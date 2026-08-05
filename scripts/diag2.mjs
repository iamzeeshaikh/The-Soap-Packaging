import { chromium } from 'playwright';
const browser = await chromium.launch();
const page = await (await browser.newContext({ viewport: { width: 320, height: 900 } })).newPage();
await page.goto('http://localhost:4321/', { waitUntil: 'networkidle' });
const bad = await page.evaluate(() => {
  const cw = document.documentElement.clientWidth;
  const out = [];
  document.querySelectorAll('label,input,img').forEach((el) => {
    const r = el.getBoundingClientRect();
    if (r.right > cw + 1 && r.width > 10) {
      const cs = getComputedStyle(el);
      out.push({tag: el.tagName, for: el.htmlFor || el.id || el.src?.slice(-40), text: (el.textContent||'').slice(0,60), ws: cs.whiteSpace, disp: cs.display, w: Math.round(r.width)});
    }
  });
  return out;
});
console.log(JSON.stringify(bad, null, 1));
await browser.close();
